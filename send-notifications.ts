// Supabase Edge Function: send-notifications
// Email automatiche ai dipendenti (via Resend):
//  - richiesta approvata / approvata parzialmente / negata / modificata
//    (anche revocata dall'HR) – chiamata dal trigger su leave_requests
//  - avviso all'HR quando un dipendente invia una nuova richiesta
//    (app_settings.admin_new_request, destinatari configurabili dal portale)
//  - promemoria fattura mensile e sollecito (pg_cron), solo se attivati nel portale
//    (app_settings.invoice_reminders = true)
//  - email di prova (chiamata da un admin dal portale)
//  - comunicazioni a una persona, a un reparto o a tutti (tab Comunicazioni, solo admin)
//
// Secrets (Edge Functions → Secrets) – invio con Gmail:
//   GMAIL_USER          indirizzo Gmail mittente, es. nome@gmail.com
//   GMAIL_APP_PASSWORD  password per le app di Google (16 caratteri, serve la verifica in due passaggi)
//   MAIL_FROM_NAME      nome mostrato come mittente (opzionale, default "Marathonbet HR")
// In alternativa a Gmail – invio con Resend (serve un dominio verificato):
//   RESEND_API_KEY   chiave API di resend.com
//   MAIL_FROM        es. "HR <hr@tuodominio.com>"
//   PORTAL_URL       es. https://hrmarathon.vercel.app   (opzionale)
//   MAIL_REPLY_TO    indirizzo per le risposte (opzionale)
//
// Deploy con "Verify JWT" DISATTIVATO: la funzione controlla da sola
// il segreto (chiamate dal database) o il token di un admin (email di prova).

import { createClient, SupabaseClient } from "npm:@supabase/supabase-js@2.45.4";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-notify-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const PORTAL_URL = Deno.env.get("PORTAL_URL") || "https://hrmarathon.vercel.app";
const MONTHS = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto",
  "settembre", "ottobre", "novembre", "dicembre"];

type Leave = {
  id: string; employee_id: string; type: string; start_date: string; end_date: string;
  working_days: number; status: string; notes?: string; half_day?: boolean;
};
type Profile = { id: string; email: string; full_name: string; role: string; status: string;
  email_notifications?: boolean; invoicing_enabled?: boolean };

const fmtDate = (iso: string) => { const [y, m, d] = iso.slice(0, 10).split("-"); return `${d}/${m}/${y}`; };
const fmtDays = (n: number) => String(Number(n)).replace(".", ",");
const ymLabel = (ym: string) => `${MONTHS[Number(ym.slice(5, 7)) - 1]} ${ym.slice(0, 4)}`;
const esc = (s: string) => String(s ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const typeLabel = (t: string) => ({ Ferie: "ferie", Permesso: "permesso", Malattia: "malattia" }[t] || t.toLowerCase());
const period = (r: Leave) => r.start_date === r.end_date
  ? `il ${fmtDate(r.start_date)}${r.half_day ? " (mezza giornata)" : ""}`
  : `dal ${fmtDate(r.start_date)} al ${fmtDate(r.end_date)}`;
const daysTxt = (r: Leave) => `${fmtDays(r.working_days)} ${Number(r.working_days) === 1 ? "giorno lavorativo" : "giorni lavorativi"}`;

function layout(title: string, name: string, paragraphs: string[], rows: [string, string][] = [],
  footer = "Email automatica del portale HR Marathonbet Italia. Per domande rispondi all'HR.") {
  const table = rows.length ? `
    <table cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;margin:16px 0;font-size:14px">
      ${rows.map(([k, v]) => `<tr>
        <td style="padding:8px 12px;border-bottom:1px solid #eceef3;color:#5b6475;width:40%">${esc(k)}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #eceef3;color:#121826;font-weight:600">${esc(v)}</td></tr>`).join("")}
    </table>` : "";
  return `<!doctype html><html><body style="margin:0;background:#f4f5f8;font-family:Segoe UI,Helvetica,Arial,sans-serif;color:#121826">
  <div style="max-width:560px;margin:0 auto;padding:24px 16px">
    <div style="background:#fff;border-radius:12px;padding:28px;border:1px solid #e6e8ee">
      <div style="font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#5b6475;margin-bottom:8px">Marathonbet Leave Control</div>
      <h1 style="font-size:20px;margin:0 0 16px">${esc(title)}</h1>
      <p style="margin:0 0 12px">Ciao ${esc(name)},</p>
      ${paragraphs.map((p) => `<p style="margin:0 0 12px;line-height:1.5">${p}</p>`).join("")}
      ${table}
      <p style="margin:20px 0 0"><a href="${PORTAL_URL}" style="display:inline-block;background:#121826;color:#fff;text-decoration:none;padding:10px 18px;border-radius:8px;font-weight:600">Apri il portale</a></p>
    </div>
    <p style="font-size:12px;color:#8a92a3;text-align:center;margin-top:16px">${esc(footer)}</p>
  </div></body></html>`;
}

// Invio: Gmail (SMTP, porta 465) se ci sono GMAIL_USER e GMAIL_APP_PASSWORD, altrimenti Resend.
let gmailTransport: any = null;
async function sendViaGmail(user: string, pass: string, to: string, subject: string, html: string) {
  if (!gmailTransport) {
    const nodemailer = (await import("npm:nodemailer@6.9.16")).default;
    gmailTransport = nodemailer.createTransport({
      host: "smtp.gmail.com", port: 465, secure: true, auth: { user, pass },
    });
  }
  const name = Deno.env.get("MAIL_FROM_NAME") || "Marathonbet HR";
  const replyTo = Deno.env.get("MAIL_REPLY_TO");
  await gmailTransport.sendMail({
    from: { name, address: user }, to, subject, html, ...(replyTo ? { replyTo } : {}),
  });
}

async function sendMail(to: string, subject: string, html: string) {
  const gUser = Deno.env.get("GMAIL_USER");
  const gPass = Deno.env.get("GMAIL_APP_PASSWORD");
  if (gUser && gPass) return await sendViaGmail(gUser, gPass.replace(/\s+/g, ""), to, subject, html);

  const key = Deno.env.get("RESEND_API_KEY");
  const from = Deno.env.get("MAIL_FROM");
  if (!key || !from) throw new Error("Servizio email non configurato: imposta GMAIL_USER e GMAIL_APP_PASSWORD (oppure RESEND_API_KEY e MAIL_FROM)");
  const replyTo = Deno.env.get("MAIL_REPLY_TO");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [to], subject, html, ...(replyTo ? { reply_to: replyTo } : {}) }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
}

async function deliver(db: SupabaseClient, p: Profile, kind: string, refKey: string, subject: string, html: string) {
  if (p.email_notifications === false || p.status !== "active") {
    await db.from("notification_log").insert({ employee_id: p.id, recipient: p.email, kind, ref_key: refKey, subject, status: "skipped" });
    return { to: p.email, status: "skipped" };
  }
  try {
    await sendMail(p.email, subject, html);
    await db.from("notification_log").insert({ employee_id: p.id, recipient: p.email, kind, ref_key: refKey, subject, status: "sent" });
    return { to: p.email, status: "sent" };
  } catch (e) {
    const error = e instanceof Error ? e.message : String(e);
    await db.from("notification_log").insert({ employee_id: p.id, recipient: p.email, kind, ref_key: refKey, subject, status: "error", error });
    return { to: p.email, status: "error", error };
  }
}

// ---------------------------------------------------------------------
// Richieste di assenza
// ---------------------------------------------------------------------
async function handleLeave(db: SupabaseClient, body: any) {
  const op: string = body.op;
  const rec: Leave | null = body.record;
  const old: Leave | null = body.old_record;
  const r = (rec || old)!;
  const { data: emp } = await db.from("profiles").select("*").eq("id", r.employee_id).single();
  if (!emp) return { skipped: "profilo non trovato" };
  const name = (emp.full_name || "").split(" ")[0] || emp.full_name;
  const what = typeLabel(r.type);
  const out: unknown[] = [];

  const datesChanged = rec && old && (rec.start_date !== old.start_date || rec.end_date !== old.end_date ||
    Number(rec.working_days) !== Number(old.working_days) || rec.type !== old.type);
  const rowsOf = (x: Leave, statusTxt: string): [string, string][] => [
    ["Tipo", x.type], ["Periodo", x.start_date === x.end_date ? fmtDate(x.start_date) : `${fmtDate(x.start_date)} → ${fmtDate(x.end_date)}`], ["Giorni", fmtDays(x.working_days)], ["Stato", statusTxt],
  ];

  let kind = "", subject = "", html = "";
  // Email automatiche solo per richieste approvate, non approvate o modificate dall'HR
  if (op === "UPDATE" && rec && old) {
    if (old.status === "Pending" && rec.status === "Approved") {
      kind = "approved";
      if (datesChanged) {
        subject = `Richiesta di ${what} approvata parzialmente`;
        html = layout("Richiesta approvata parzialmente", name, [
          `la tua richiesta di <strong>${esc(what)}</strong> ${period(old)} è stata <strong>approvata in parte</strong>.`,
          `Periodo approvato: <strong>${period(rec)}</strong> (${daysTxt(rec)}). I giorni esclusi non sono stati concessi.`,
        ], rowsOf(rec, "Approvata"));
      } else {
        subject = `Richiesta di ${what} approvata ✓`;
        html = layout("Richiesta approvata", name, [
          `la tua richiesta di <strong>${esc(what)}</strong> ${period(rec)} è stata <strong>approvata</strong>.`,
        ], rowsOf(rec, "Approvata"));
      }
    } else if (rec.status === "Rejected" && old.status !== "Rejected") {
      kind = "rejected";
      subject = `Richiesta di ${what} non approvata`;
      html = layout("Richiesta non approvata", name, [
        `la tua richiesta di <strong>${esc(what)}</strong> ${period(rec)} <strong>non è stata approvata</strong>.`,
        "Per chiarimenti contatta l'HR.",
      ], rowsOf(rec, "Non approvata"));
    } else if (rec.status === "Revoked" && old.status !== "Revoked") {
      kind = "modified";
      subject = `Richiesta di ${what} modificata: assenza revocata`;
      html = layout("Assenza revocata", name, [
        `l'assenza per <strong>${esc(what)}</strong> ${period(rec)} è stata <strong>revocata</strong> dall'HR.`,
        "I giorni tornano disponibili nel tuo saldo.",
      ], rowsOf(rec, "Revocata"));
    } else if (datesChanged || rec.status !== old.status) {
      kind = "modified";
      const stato = { Pending: "In attesa", Approved: "Approvata", Rejected: "Non approvata", Revoked: "Revocata" }[rec.status] || rec.status;
      subject = `Richiesta di ${what} modificata`;
      html = layout("Richiesta modificata", name, [
        `la tua richiesta di <strong>${esc(what)}</strong> è stata modificata dall'HR.`,
        datesChanged ? `Prima: ${period(old)} (${daysTxt(old)}). Ora: <strong>${period(rec)}</strong> (${daysTxt(rec)}).` : "",
      ].filter(Boolean), rowsOf(rec, stato));
    }
  }

  // Il dipendente non riceve email per le modifiche fatte da lui stesso
  if (kind && body.actor !== r.employee_id) {
    out.push(await deliver(db, emp, kind, r.id, subject, html));
  }

  // Avviso all'admin: nuova richiesta inviata da un dipendente (non quando la inserisce un admin)
  if (op === "INSERT" && rec && rec.status === "Pending") {
    let actorIsAdmin = false;
    if (body.actor && body.actor !== rec.employee_id) {
      const { data: a } = await db.from("profiles").select("role").eq("id", body.actor).maybeSingle();
      actorIsAdmin = a?.role === "admin";
    }
    if (!actorIsAdmin) out.push(...(await notifyAdminsNewRequest(db, emp, rec)));
  }

  return { sent: out };
}

// Impostazione "Avviso nuove richieste" (app_settings.admin_new_request):
// { enabled: true/false, to: "a@x.com, b@y.com" }. Senza indirizzi usa GMAIL_USER.
async function adminAlertSetting(db: SupabaseClient) {
  const { data } = await db.from("app_settings").select("value").eq("key", "admin_new_request").maybeSingle();
  const v = (data?.value ?? {}) as { enabled?: boolean; to?: string };
  const to = String(v.to || Deno.env.get("NOTIFY_ADMINS") || Deno.env.get("GMAIL_USER") || "")
    .split(/[,;\s]+/).map((x) => x.trim()).filter((x) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x));
  return { enabled: v.enabled !== false, to };
}

async function notifyAdminsNewRequest(db: SupabaseClient, emp: Profile, rec: Leave) {
  const st = await adminAlertSetting(db);
  if (!st.enabled || !st.to.length) return [];
  const what = typeLabel(rec.type);
  const subject = `Nuova richiesta di ${what}: ${emp.full_name}`;
  const html = layout("Nuova richiesta da approvare", "HR", [
    `<strong>${esc(emp.full_name)}</strong> ha inviato una richiesta di <strong>${esc(what)}</strong> ${period(rec)} (${daysTxt(rec)}).`,
    rec.notes ? `Note: ${esc(rec.notes)}` : "",
    "Aprila nel portale per approvarla o rifiutarla.",
  ].filter(Boolean), [
    ["Dipendente", emp.full_name], ["Tipo", rec.type],
    ["Periodo", rec.start_date === rec.end_date ? fmtDate(rec.start_date) : `${fmtDate(rec.start_date)} → ${fmtDate(rec.end_date)}`],
    ["Giorni", fmtDays(rec.working_days)],
  ], "Avviso automatico del portale HR: si disattiva da Comunicazioni → Email automatiche.");
  const out: unknown[] = [];
  for (const to of st.to) {
    try {
      await sendMail(to, subject, html);
      await db.from("notification_log").insert({ employee_id: emp.id, recipient: to, kind: "admin_new_request", ref_key: rec.id, subject, status: "sent" });
      out.push({ to, status: "sent" });
    } catch (e) {
      const error = e instanceof Error ? e.message : String(e);
      await db.from("notification_log").insert({ employee_id: emp.id, recipient: to, kind: "admin_new_request", ref_key: rec.id, subject, status: "error", error });
      out.push({ to, status: "error", error });
    }
  }
  return out;
}

// ---------------------------------------------------------------------
// Promemoria fattura
// ---------------------------------------------------------------------
async function invoiceRemindersEnabled(db: SupabaseClient) {
  const { data } = await db.from("app_settings").select("value").eq("key", "invoice_reminders").maybeSingle();
  return data?.value === true;
}

async function handleInvoiceReminder(db: SupabaseClient, mode: "upcoming" | "overdue", onlyIds?: string[]) {
  const now = new Date();
  const ref = mode === "overdue" ? new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1)) : now;
  const ym = `${ref.getUTCFullYear()}-${String(ref.getUTCMonth() + 1).padStart(2, "0")}`;
  const kind = mode === "overdue" ? "invoice_overdue" : "invoice_reminder";

  let q = db.from("profiles").select("*").eq("status", "active").eq("invoicing_enabled", true);
  if (onlyIds?.length) q = q.in("id", onlyIds);
  const { data: people, error } = await q;
  if (error) throw error;

  const { data: vals } = await db.from("payslip_validations").select("employee_id").eq("month", `${ym}-01`);
  const validated = new Set((vals || []).map((v: { employee_id: string }) => v.employee_id));
  const { data: already } = await db.from("notification_log").select("employee_id")
    .eq("kind", kind).eq("ref_key", ym).eq("status", "sent");
  const done = new Set((already || []).map((v: { employee_id: string }) => v.employee_id));

  const out: unknown[] = [];
  for (const p of people || []) {
    if (validated.has(p.id) || (!onlyIds && done.has(p.id))) continue;
    const name = (p.full_name || "").split(" ")[0];
    const label = ymLabel(ym);
    const subject = mode === "overdue"
      ? `Sollecito: fattura di ${label} non ancora validata`
      : `Promemoria: prepara la fattura di ${label}`;
    const html = mode === "overdue"
      ? layout("Fattura da completare", name, [
          `la fattura di <strong>${label}</strong> risulta ancora <strong>da validare</strong>.`,
          "Apri il tab <strong>Fatture</strong> del portale, controlla giorni e importo e completa i dati, così l'HR può validarla.",
        ])
      : layout("Promemoria fattura", name, [
          `il mese di <strong>${label}</strong> sta per chiudersi: ricordati di preparare la fattura.`,
          "Nel tab <strong>Fatture</strong> del portale trovi la simulazione con giorni lavorati e importo: compila numero e descrizione e genera il PDF.",
        ]);
    out.push(await deliver(db, p, kind, ym, subject, html));
  }
  return { month: ym, mode, sent: out };
}

// ---------------------------------------------------------------------
// Comunicazioni (mailing list): un admin scrive a una persona, a un reparto o a tutti.
// Ogni destinatario riceve la propria email (gli indirizzi degli altri non sono visibili).
// "{nome}" nell'oggetto o nel testo diventa il nome di battesimo del destinatario.
// ---------------------------------------------------------------------
const MAX_BROADCAST = 200;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function handleBroadcast(db: SupabaseClient, adminId: string, body: any) {
  const subjectTpl = String(body.subject || "").trim().slice(0, 200);
  const messageTpl = String(body.message || "").replace(/\r\n/g, "\n").trim().slice(0, 20000);
  if (!subjectTpl || !messageTpl) throw new Error("Oggetto e messaggio sono obbligatori");
  const ids: string[] = Array.isArray(body.employee_ids) ? [...new Set(body.employee_ids.map(String))] as string[] : [];
  if (!ids.length) throw new Error("Nessun destinatario selezionato");
  if (ids.length > MAX_BROADCAST) throw new Error(`Massimo ${MAX_BROADCAST} destinatari per invio`);

  const { data: people, error } = await db.from("profiles").select("*").in("id", ids).eq("status", "active");
  if (error) throw error;
  const { data: sender } = await db.from("profiles").select("full_name").eq("id", adminId).single();
  const signature = sender?.full_name ? `${sender.full_name} – Marathonbet Italia` : "HR Marathonbet Italia";
  const refKey = crypto.randomUUID();

  const out: unknown[] = [];
  for (const [i, p] of (people || []).entries()) {
    const first = (p.full_name || "").split(" ")[0] || p.full_name || "";
    const fill = (s: string) => s.replaceAll("{nome}", first);
    const paragraphs = fill(messageTpl).split(/\n{2,}/).map((para) => esc(para).replace(/\n/g, "<br>"));
    const html = layout(fill(subjectTpl), first, [...paragraphs, `<span style="color:#5b6475">${esc(signature)}</span>`], [],
      "Comunicazione inviata dal portale HR Marathonbet Italia. Per rispondere, rispondi a questa email.");
    // Le comunicazioni arrivano anche a chi ha disattivato le notifiche automatiche
    out.push(await deliver(db, { ...p, email_notifications: true }, "broadcast", refKey, fill(subjectTpl), html));
    if (i < (people || []).length - 1) await sleep(550); // limite Resend: 2 email al secondo
  }
  return { ref: refKey, sent: out };
}

// ---------------------------------------------------------------------
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Metodo non consentito" }, 405);

  const url = Deno.env.get("SUPABASE_URL")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const db = createClient(url, serviceKey, { auth: { persistSession: false } });
  const body = await req.json().catch(() => ({}));

  // Autorizzazione: segreto condiviso (database / cron) oppure admin attivo (portale)
  // Segreto condiviso: generato nel Vault da supabase_modules_notifications.sql
  const sent = req.headers.get("x-notify-secret") || "";
  const { data: okSecret } = sent ? await db.rpc("check_notify_secret", { s: sent }) : { data: false };
  const fromDb = okSecret === true;
  let adminId: string | null = null;
  if (!fromDb) {
    const caller = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
    });
    const { data: { user } } = await caller.auth.getUser();
    if (!user) return json({ error: "Non autorizzato" }, 401);
    const { data: me } = await db.from("profiles").select("role, status").eq("id", user.id).single();
    if (me?.role !== "admin" || me?.status !== "active") return json({ error: "Solo gli admin" }, 403);
    adminId = user.id;
  }

  try {
    if (body.event === "leave" && fromDb) return json(await handleLeave(db, body));
    if (body.event === "invoice_reminder") {
      // Gli invii programmati (25 e 3 del mese) partono solo se attivati dall'admin nel portale;
      // il pulsante "Invia promemoria fattura" nella scheda funziona sempre.
      if (!adminId && !(await invoiceRemindersEnabled(db))) return json({ skipped: "promemoria fatture disattivati" });
      const mode = body.mode === "overdue" ? "overdue" : "upcoming";
      const ids = Array.isArray(body.employee_ids) ? body.employee_ids.map(String) : undefined;
      return json(await handleInvoiceReminder(db, mode, adminId ? ids : undefined));
    }
    if (body.event === "broadcast" && adminId) return json(await handleBroadcast(db, adminId, body));
    if (body.event === "test" && adminId) {
      const { data: p } = await db.from("profiles").select("*").eq("id", String(body.employee_id || adminId)).single();
      if (!p) return json({ error: "Utente non trovato" }, 404);
      const res = await deliver(db, { ...p, email_notifications: true }, "test", null as unknown as string,
        "Email di prova – Marathonbet Leave Control",
        layout("Email di prova", (p.full_name || "").split(" ")[0], [
          "questa è un'email di prova del portale HR: le notifiche funzionano correttamente.",
          "Riceverai un'email quando una tua richiesta viene approvata, non approvata o modificata dall'HR.",
        ]));
      return json(res, (res as { status: string }).status === "error" ? 500 : 200);
    }
    return json({ error: "Evento non riconosciuto" }, 400);
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : String(e) }, 500);
  }
});
