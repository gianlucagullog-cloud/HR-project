# Marathonbet Leave Control

Portale HR per gestione ferie, permessi e malattie.
Stack: **HTML + CSS + JS statico** sul frontend, **Supabase** (Auth + Postgres + RLS) sul backend, deploy via **Vercel** o **GitHub Pages**.

## Novità rispetto alla versione precedente

- Registrazione autonoma degli utenti (signup) con **approvazione admin obbligatoria**.
- Nuova vista admin **Utenti**: approva/rifiuta registrazioni, cambia ruolo, modifica quote, disattiva account.
- UI ridisegnata: navigazione singola, palette professionale, rimossi residui del template "sports betting".
- Quota ferie annuale di default: **33 giorni**.
- Badge di notifica con conteggio richieste in attesa e utenti da approvare.
- Chip "quota residua" nella pagina Nuova richiesta.

## Setup Supabase (una tantum)

1. Apri il tuo progetto su [supabase.com](https://supabase.com).
2. Vai su **SQL Editor → New query**.
3. Copia il contenuto di `supabase_setup.sql` ed esegui.
4. (Opzionale, consigliato in dev) Vai su **Authentication → Providers → Email** e **disattiva** "Confirm email" se vuoi che gli utenti possano loggarsi subito dopo il signup senza verificare l'email. In produzione lasciala attiva.

### Creare il primo admin

1. Registrati dal portale con la tua email.
2. Torna nel SQL Editor di Supabase e lancia:
   ```sql
   update public.profiles
      set role = 'admin', status = 'active'
    where email = 'TUA_EMAIL@azienda.com';
   ```
3. Ricarica il portale e accedi: vedrai la Dashboard HR completa.
4. Da quel momento approvi gli altri utenti dal tab **Utenti**.

## Schede dipendente e simulazione busta paga

Tab **Dipendenti** (solo admin). Per ogni dipendente attivo:

- **Dati contrattuali**: ruolo, dipartimento, data inizio contratto, salario annuo lordo, daily rate (calcolabile da salario ÷ 260 gg), quota ferie, note.
- **Saldo ferie** automatico per l'anno: totale spettante (pro-rata dal mese di inizio contratto), godute, in attesa, residue.
- **Simulazione busta paga** mensile (importi lordi): daily rate × giorni lavorati (giorni lavorativi lun–ven − ferie, permessi e malattia approvati), più voci bonus **Ferie pagate** (giorni × daily rate) e **Rimborso** (importo libero). Stampabile.

- **Saldo ferie su anno solare** (1 gennaio – 31 dicembre, nessun riporto): pulsanti *Azzera godute* (riparte solo il contatore, richieste e fatture invariate; annullabile) e *Azzera in attesa* (rifiuta le richieste di ferie pendenti).
- **Validazione mensile**: *Valida importo* congela l'importo del mese (tabella `payslip_validations`); il mese non è più modificabile finché non annulli la validazione.
- **Fatturato**: tabella mesi dell'anno (simulato / validato / stato), totale validato nell'anno, da validare, totale complessivo.
- **Tipo di compenso** per dipendente: *Daily rate × giorni lavorati* oppure *Salario fisso annuo* fatturato 1/12 al mese (pro-rata solo nel mese di inizio contratto, assenze non scalate).
- Con il daily rate il salario annuo è calcolato come daily rate × 228. Si pagano solo i giorni lavorati; le ferie non sono retribuite.
- **Dati di fatturazione** per dipendente: intestatario, email per le fatture, indirizzo, P.IVA / codice fiscale.
- **Dati bancari**: intestatario conto, banca, IBAN (con controllo di validità), BIC/SWIFT; riportati nel PDF e nella mail della fattura.
- **Invia fattura** (solo mesi validati): scarica il PDF del prospetto e apre una nuova email nel programma di posta predefinito (es. Outlook) già compilata; il portale registra data e destinatario dell'invio.

Setup una tantum: esegui `supabase_payroll.sql` poi `supabase_validations.sql` e `supabase_billing.sql` nel SQL Editor (crea `employee_pay` e `payslip_items`, visibili solo agli admin, e blocca la modifica di ruolo/stato/quota da parte dei non-admin).

## Festività e calendario

- I giorni lavorativi escludono weekend e festività nazionali italiane (Pasquetta calcolata, San Francesco 4 ottobre dal 2026): valgono per richieste, saldo ferie e fatture a giornata. I mesi già validati non cambiano.
- Tab **Calendario** (admin): assenze del mese per dipendente, raggruppate per reparto, con avviso quando due persone dello stesso reparto sono assenti nello stesso giorno.

## Funzioni di supporto

- **Dashboard**: da ottobre elenca chi ha ancora ferie da pianificare entro il 31/12; nei primi 10 giorni del mese mostra la chiusura del mese precedente (fatture validate, inviate, schede incomplete).
- **Approvazioni**: avviso se nello stesso reparto qualcuno è già assente nelle stesse date, con conferma prima di approvare.
- **Mezze giornate**: casella nel form richiesta (solo per un giorno), conteggiate 0,5.
- **Storico compensi**: quando cambi tariffa o salario nella scheda, il portale chiede da quale mese vale; i mesi precedenti restano al compenso vecchio (tabella `employee_rate_history`).
- **Costi**: tab con fatturato validato + stima dei mesi non validati, per reparto, mese e dipendente.
- **Fatture**: numero proposto progressivo dopo l'ultimo dell'anno, blocco dei numeri doppi in validazione, avviso se un importo modificato a mano si scosta di oltre il 5% dal calcolo.
- **Calendario**: pulsante *Esporta per Outlook* (.ics con le assenze approvate da inizio anno).

- **Rimborsi spese** (scheda dipendente e La mia scheda): il dipendente inserisce data, cosa ha comprato e importo. *Totale da rimborsare* = spese richieste − voci "Rimborso" in fattura. L'admin può inserire il totale con un clic nella fattura del mese (o scegliendo "Rimborso" tra le voci, che si precompila).

Setup: esegui `supabase_features.sql` e `supabase_expenses.sql` nel SQL Editor.

## Fatture e rimborsi come funzioni per utente

- Per il dipendente, **La mia scheda** mostra solo dati contrattuali e saldo ferie. Fatture (simulazione, dati di fatturazione, storico) e **Rimborsi spese** hanno ciascuno il proprio tab.
- Nella scheda dipendente (admin) ci sono tre sotto-tab: **Scheda**, **Fatture**, **Rimborsi spese**.
- In *Dati contrattuali → Funzioni attive per l'utente* l'admin attiva/disattiva per ogni persona: **Fatturazione**, **Rimborsi spese**, **Notifiche email**. Con la fatturazione disattivata spariscono il tab Fatture, i dati bancari/fatturazione nella scheda e la persona non conta nei totali fatture dell'elenco dipendenti.

## Notifiche email

Email automatiche al dipendente solo quando l'HR **approva** (anche parzialmente), **non approva** o **modifica** (anche revoca) una sua richiesta. All'HR arriva un avviso quando un dipendente invia una nuova richiesta (attivabile e con destinatari configurabili da **Comunicazioni → Email automatiche**; senza destinatari va al Gmail mittente).

**Promemoria fatture** (il 25 del mese e sollecito il 3 del mese successivo se la fattura non è validata): opzionali, si attivano/disattivano dal tab **Comunicazioni → Email automatiche** (tabella `app_settings`, chiave `invoice_reminders`, default disattivati; esegui `supabase_app_settings.sql`). Il pulsante *Invia promemoria fattura* nella scheda dipendente funziona sempre. Ogni invio è registrato in `notification_log`.

Setup una tantum:

1. **Resend**: crea un account su resend.com, verifica il dominio mittente (record DNS) e crea una API key.
2. **Edge Function**: Supabase → Edge Functions → nuova funzione `send-notifications` con il contenuto di `send-notifications.ts`. Disattiva **Verify JWT** (la funzione controlla da sola il segreto o il token admin).
3. **Secrets** della funzione: `RESEND_API_KEY`, `MAIL_FROM` (es. `Marathonbet HR <hr@marathonbet.it>`), opzionali `PORTAL_URL`, `MAIL_REPLY_TO`, `NOTIFY_ADMINS`.
4. **SQL Editor**: esegui `supabase_modules_notifications.sql` (genera da solo il segreto condiviso nel Vault).
5. Prova dalla scheda di un dipendente con **Invia email di prova**.

## Comunicazioni (mailing list)

Tab **Comunicazioni** (solo admin): scrivi a **tutto il team**, a **un reparto** o a **persone selezionate**. Ogni destinatario riceve la propria email (gli indirizzi degli altri non sono visibili), che inizia con "Ciao" e il suo nome; `{nome}` nel testo o nell'oggetto diventa il nome di battesimo. Le comunicazioni arrivano anche a chi ha disattivato le notifiche automatiche. Ogni invio è registrato in `notification_log` (kind `broadcast`) e compare in *Inviate di recente*.

- **Invia dal portale**: passa dalla Edge Function `send-notifications` (serve Resend configurato, vedi *Notifiche email*).
- **Apri in Outlook**: apre una nuova email nel programma di posta con i destinatari in Ccn (funziona anche senza Resend; testo non personalizzato per nome).

Dopo l'aggiornamento ripubblica la Edge Function `send-notifications` con il nuovo `send-notifications.ts`.

## Sicurezza

Esegui `supabase_security.sql` nel SQL Editor: i dipendenti possono inserire solo richieste in attesa, annullare la validazione solo di fatture non ancora inviate e non possono cambiare la propria email.

## Deploy

### Vercel (consigliato)
Il repository è già collegato a Vercel. Ogni push su `main` fa il deploy.

### GitHub Pages
1. `Settings → Pages → Build and deployment → Deploy from a branch → main /(root)`.
2. Il file `.nojekyll` disabilita il processing Jekyll.

## File

| File | Descrizione |
|---|---|
| `index.html`        | Markup unico della SPA (login, signup, pending, app) |
| `styles.css`        | Design system del portale |
| `app.js`            | Logica client, integrazione Supabase |
| `supabase_setup.sql`| Schema DB, trigger e RLS |
| `supabase_payroll.sql`| Tabelle schede dipendente / payslip + fix sicurezza profili |
| `supabase_validations.sql`| Azzeramento ferie e validazione mesi fatturati |
| `supabase_billing.sql`| Dati di fatturazione e tracciamento invio fatture |
| `supabase_modules_notifications.sql`| Funzioni per utente, registro email, trigger e promemoria |
| `send-notifications.ts`| Edge Function per le email (Resend) |
| `.nojekyll`         | Evita che GitHub Pages processi i file |

## Flusso utente

1. Un nuovo dipendente visita il portale → tab **Registrati** → crea account.
2. Il trigger su Supabase crea il record `profiles` con `status='pending'`.
3. L'utente vede la schermata "Account in attesa di approvazione".
4. Un admin entra nel tab **Utenti**, preme **Approva** (eventualmente modifica ruolo/quota).
5. L'utente ricarica e può entrare nel portale.

## Sicurezza

Le policy RLS garantiscono che:

- Un dipendente veda solo il proprio profilo e le proprie richieste.
- Solo gli admin possano leggere tutti i profili e tutte le richieste.
- Solo gli admin possano approvare, rifiutare o eliminare richieste.
- Un utente non-attivo (pending/disabled) non può inserire nuove richieste.

Non c'è mai la `service_role` nel frontend: si usa solo la `anon key`.
