// =====================================================================
// Marathonbet Leave Control - client
// =====================================================================

const SUPABASE_CONFIG = {
  url: "https://dnyoefjtbkjqtyvitiif.supabase.co",
  anonKey:
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRueW9lZmp0YmtqcXR5dml0aWlmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY1ODM4NjUsImV4cCI6MjA5MjE1OTg2NX0.rWX1-cD8BRv5wt6_BdB--GQ1d1OkVHw87STLnXRTL0I"
};

const DEFAULT_QUOTA = 33;
// Viste del dipendente che usano i dati di "La mia scheda"
const MY_VIEWS = ["mycard", "myinvoices", "myexpenses"];

const state = {
  activeView: "history",
  periodPreset: "currentYear",
  periodStart: "",
  periodEnd: "",
  session: null,
  profile: null,
  employees: [],
  allUsers: [],
  requests: [],
  historyRows: [],
  // schede dipendente
  payData: {},            // employee_id -> riga employee_pay
  selectedEmployeeId: "",
  payMonth: "",           // "YYYY-MM"
  payItems: [],           // voci del mese selezionato
  payItemsAll: [],        // tutte le voci del dipendente selezionato
  validations: [],        // mesi validati del dipendente selezionato
  rateHistory: {},
  claims: {},             // employee_id -> richieste rimborso spese
  expenseAdj: {},         // employee_id -> rettifica manuale del totale da rimborsare        // employee_id -> [{valid_from, pay_type, daily_rate, annual_salary}]
  billing: {},            // anno -> { validations, items } per tutti i dipendenti (admin)
  costYear: 0,
  leaveAdj: {},           // "employeeId|anno" -> giorni godute azzerati
  monthDays: {},          // "employeeId|YYYY-MM" -> { workable, worked } modificati a mano
  valDays: {},            // "employeeId|YYYY-MM" -> giorni lavorati della fattura validata
  monthDaysAvailable: true,
  myValidations: [],      // fatture validate del dipendente loggato ("La mia scheda")
  myItems: [],            // voci extra (rimborsi ecc.) del dipendente loggato
  myMonth: "",            // mese della simulazione in "La mia scheda" (YYYY-MM)
  drafts: {},             // "employeeId|YYYY-MM" -> dati fattura compilati (tabella invoice_drafts)
  draftsAvailable: true   // false se la tabella invoice_drafts non esiste ancora
};

const refs = {
  body: document.body,

  // auth
  authScreen: el("authScreen"),
  tabLogin: el("tabLogin"),
  tabSignup: el("tabSignup"),
  loginForm: el("loginForm"),
  loginEmail: el("loginEmail"),
  loginPassword: el("loginPassword"),
  loginStatus: el("loginStatus"),
  signupForm: el("signupForm"),
  signupName: el("signupName"),
  signupEmail: el("signupEmail"),
  signupPassword: el("signupPassword"),
  signupStatus: el("signupStatus"),
  configBanner: el("configBanner"),

  // pending
  pendingScreen: el("pendingScreen"),
  pendingName: el("pendingName"),
  pendingLogout: el("pendingLogout"),

  // app
  appContent: el("appContent"),
  logoutButton: el("logoutButton"),
  roleSwitch: el("roleSwitch"),
  myCard: el("myCard"),
  myStatus: el("myStatus"),
  myInvoices: el("myInvoices"),
  myInvStatus: el("myInvStatus"),
  myExpenses: el("myExpenses"),
  previewBanner: el("previewBanner"),
  previewExit: el("previewExit"),
  previewAs: el("previewAs"),
  previewText: el("previewText"),
  userChip: el("userChip"),
  navButtons: [...document.querySelectorAll(".nav-item")],
  panels: [...document.querySelectorAll(".view-panel")],

  // dashboard
  metricsGrid: el("metricsGrid"),
  pendingList: el("pendingList"),
  teamSummary: el("teamSummary"),
  pendingBadge: el("pendingBadge"),
  usersBadge: el("usersBadge"),

  // period
  periodPreset: el("periodPreset"),
  periodStart: el("periodStart"),
  periodEnd: el("periodEnd"),

  // request form
  requestForm: el("requestForm"),
  employeeSelect: el("employeeSelect"),
  leaveType: el("leaveType"),
  startDate: el("startDate"),
  endDate: el("endDate"),
  requestNotes: el("requestNotes"),
  requestStatus: el("requestStatus"),
  workingDaysInfo: el("workingDaysInfo"),
  halfDay: el("halfDay"),
  quotaChip: el("quotaChip"),

  // approvals
  approvalQueue: el("approvalQueue"),

  // history
  historyTableBody: el("historyTableBody"),
  filterStatus: el("filterStatus"),
  filterEmployee: el("filterEmployee"),
  historyStart: el("historyStart"),
  historyEnd: el("historyEnd"),
  exportCsvButton: el("exportCsvButton"),

  // team
  teamTable: el("teamTable"),

  // users
  usersTableBody: el("usersTableBody"),
  createUserForm: el("createUserForm"),
  newUserName: el("newUserName"),
  newUserEmail: el("newUserEmail"),
  newUserPassword: el("newUserPassword"),
  newUserRole: el("newUserRole"),
  newUserQuota: el("newUserQuota"),
  createUserStatus: el("createUserStatus"),

  // schede dipendente
  empSelect: el("empSelect"),
  empDirectory: el("empDirectory"),
  empDetail: el("empDetail"),
  empBack: el("empBack"),
  dirMetrics: el("dirMetrics"),
  dirSearch: el("dirSearch"),
  dirDept: el("dirDept"),
  dirCount: el("dirCount"),
  dirBody: el("dirBody"),
  dirMonthHead: el("dirMonthHead"),
  empEmpty: el("empEmpty"),
  empSheet: el("empSheet"),
  empName: el("empName"),
  empMeta: el("empMeta"),
  kpiRate: el("kpiRate"),
  kpiRateBox: el("kpiRateBox"),
  empRateBox: el("empRateBox"),
  kpiRateLabel: el("kpiRateLabel"),
  empPayType: el("empPayType"),
  empRateLabel: el("empRateLabel"),
  empRateSub: el("empRateSub"),
  kpiSalary: el("kpiSalary"),
  kpiLeave: el("kpiLeave"),
  empForm: el("empForm"),
  empJobTitle: el("empJobTitle"),
  empDepartment: el("empDepartment"),
  departmentList: el("departmentList"),
  empContractStart: el("empContractStart"),
  empSalary: el("empSalary"),
  empRate: el("empRate"),
  empRateHint: el("empRateHint"),
  empQuota: el("empQuota"),
  empNotes: el("empNotes"),
  empModInvoicing: el("empModInvoicing"),
  empModInvoiceHistory: el("empModInvoiceHistory"),
  empModExpenses: el("empModExpenses"),
  empModEmail: el("empModEmail"),
  empBillingName: el("empBillingName"),
  empBillingEmail: el("empBillingEmail"),
  empBillingAddress: el("empBillingAddress"),
  empTaxId: el("empTaxId"),
  empBankHolder: el("empBankHolder"),
  empBankName: el("empBankName"),
  empIban: el("empIban"),
  empIbanHint: el("empIbanHint"),
  empBic: el("empBic"),
  empStatus: el("empStatus"),
  leaveYearLabel: el("leaveYearLabel"),
  leaveTotal: el("leaveTotal"),
  leaveTotalDetail: el("leaveTotalDetail"),
  leaveUsed: el("leaveUsed"),
  leavePending: el("leavePending"),
  leaveRemaining: el("leaveRemaining"),
  leaveBar: el("leaveBar"),
  leaveOther: el("leaveOther"),
  payMonth: el("payMonth"),
  payPrint: el("payPrint"),
  payGenerate: el("payGenerate"),
  payBody: el("payBody"),
  payTotal: el("payTotal"),
  payDaysDetail: el("payDaysDetail"),
  payItemForm: el("payItemForm"),
  payItemKind: el("payItemKind"),
  payItemRefWrap: el("payItemRefWrap"),
  payItemRef: el("payItemRef"),
  payItemDays: el("payItemDays"),
  payItemDaysWrap: el("payItemDaysWrap"),
  payItemAmount: el("payItemAmount"),
  payItemAmountWrap: el("payItemAmountWrap"),
  payItemDesc: el("payItemDesc"),
  payStatus: el("payStatus"),
  payValidation: el("payValidation"),
  payInvoiceForm: el("payInvoiceForm"),
  payInvNumber: el("payInvNumber"),
  payInvDesc: el("payInvDesc"),
  payInvDays: el("payInvDays"),
  payInvDaysWrap: el("payInvDaysWrap"),
  payInvDaysHint: el("payInvDaysHint"),
  payInvTotal: el("payInvTotal"),
  payInvTotalHint: el("payInvTotalHint"),
  leaveResetUsed: el("leaveResetUsed"),
  leaveUndoReset: el("leaveUndoReset"),
  leaveResetPending: el("leaveResetPending"),
  invYearLabel: el("invYearLabel"),
  invYearValidated: el("invYearValidated"),
  invYearCount: el("invYearCount"),
  invYearOpen: el("invYearOpen"),
  invAllTime: el("invAllTime"),
  invAllTimeCount: el("invAllTimeCount"),
  invBody: el("invBody"),
  invTotSim: el("invTotSim"),
  invTotVal: el("invTotVal"),

  // template
  metricTemplate: el("metricCardTemplate")
};

function el(id) { return document.getElementById(id); }

const supabaseClient = createSupabaseClient();

initialize();

// =====================================================================
// BOOTSTRAP
// =====================================================================

async function initialize() {
  hydratePeriodInputs();
  bindEvents();

  if (!supabaseClient) {
    refs.configBanner.classList.remove("hidden");
    setStatus(refs.loginStatus, "Configurazione Supabase mancante. Vedi console.", "error");
    return;
  }

  const { data, error } = await supabaseClient.auth.getSession();
  if (error) {
    setStatus(refs.loginStatus, `Errore sessione: ${error.message}`, "error");
    return;
  }

  await handleSession(data.session);

  supabaseClient.auth.onAuthStateChange(async (_event, session) => {
    await handleSession(session);
  });
}

function createSupabaseClient() {
  const ok =
    SUPABASE_CONFIG.url &&
    SUPABASE_CONFIG.anonKey &&
    !SUPABASE_CONFIG.url.includes("YOUR_SUPABASE_URL") &&
    !SUPABASE_CONFIG.anonKey.includes("YOUR_SUPABASE_ANON_KEY");

  if (!ok || !window.supabase?.createClient) return null;
  return window.supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey);
}

// =====================================================================
// EVENTS
// =====================================================================

function bindEvents() {
  // Auth tabs
  refs.tabLogin.addEventListener("click", () => switchAuthTab("login"));
  refs.tabSignup.addEventListener("click", () => switchAuthTab("signup"));

  refs.loginForm.addEventListener("submit", handleLogin);
  refs.signupForm.addEventListener("submit", handleSignup);
  refs.logoutButton.addEventListener("click", handleLogout);
  refs.pendingLogout.addEventListener("click", handleLogout);

  // Admin: anteprima "vista dipendente" e ritorno
  refs.roleSwitch.addEventListener("click", () => setEmployeePreview(!state.previewEmployee));
  refs.previewExit.addEventListener("click", () => setEmployeePreview(false));
  refs.previewAs.addEventListener("change", () => {
    state.previewAsId = refs.previewAs.value;
    state.myMonth = "";
    syncRoleUI();
    populateEmployeeOptions();
    render();
    if (MY_VIEWS.includes(state.activeView)) loadMyCard();
  });

  // Fatture (dipendente): scarica PDF di una fattura validata
  refs.myInvoices.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-my-pdf]");
    if (btn) downloadMyInvoice(btn.dataset.myPdf, btn);
    const gen = e.target.closest("#myGenerate");
    if (gen) generateMyInvoice(gen);
    const undo = e.target.closest("[data-my-unvalidate]");
    if (undo) cancelMyValidation(undo);
    if (e.target.closest("#myColorReset")) {
      saveMyInvoiceColors(myInvoiceTemplate(), null).then(syncMyColorInputs);
      syncMyColorInputs();
      setStatus(refs.myInvStatus, "Colori originali del modello ripristinati.", "success");
    }
    if (e.target.closest("#myPreview")) openInvoicePreview();
    if (e.target.closest("#myBillingEdit")) { state.myBillingEditing = true; renderMyCard(); }
    if (e.target.closest("#myBillingCancel")) { state.myBillingEditing = false; renderMyCard(); }
  });
  // Fatture (dipendente): scelta del modello grafico della fattura
  refs.myInvoices.addEventListener("change", (e) => {
    if (e.target.id === "myTemplate") { saveMyInvoiceTemplate(e.target.value); syncMyColorInputs(); openInvoicePreview(); }
    if (e.target.id === "myColorA" || e.target.id === "myColorB") {
      saveMyInvoiceColors(myInvoiceTemplate(), {
        a: document.getElementById("myColorA").value,
        b: document.getElementById("myColorB").value
      });
      setStatus(refs.myInvStatus, "Colori della fattura salvati.", "success");
      refreshInvoicePreview();
    }
  });
  // La mia scheda: periodo del fatturato (3/6/9/12 mesi)
  refs.myCard?.addEventListener("change", (e) => {
    if (e.target.id === "myLeaveYear") { state.myLeaveYear = Number(e.target.value); renderMyCard(); }
    if (e.target.id === "myRevMonths") { state.myRevMonths = Number(e.target.value); renderMyCard(); }
  });
  // Fatture (dipendente): salvataggio dei propri dati di fatturazione
  refs.myInvoices.addEventListener("submit", (e) => {
    if (e.target.id === "myBillingForm") { e.preventDefault(); saveMyBilling(e.target); }
  });
  // Fatture (dipendente): simulazione fattura (mese, numero, descrizione)
  refs.myInvoices.addEventListener("input", (e) => {
    if (!state.profile) return;
    if (e.target.id === "myMonth") {
      if (!e.target.value) return;
      state.myMonth = e.target.value;
      renderMySim();
    } else {
      const key = { myInvNumber: "number", myInvDesc: "description", myInvDays: "days", myInvTotal: "total" }[e.target.id];
      if (!key || mySimData().validated) return;
      setPayOverride(viewerId(), state.myMonth, { [key]: e.target.value.trim() });
      renderMySim();
    }
  });

  // Main nav + inline link-buttons with data-view-target
  document.querySelectorAll("[data-view-target]").forEach((button) => {
    button.addEventListener("click", () => {
      state.activeView = button.dataset.viewTarget;
      if (state.activeView === "employees") openDirectory();
      if (state.activeView === "costs") renderCosts(true);
      if (state.activeView === "bonus") renderBonusView(true);
      if (state.activeView === "extradays") renderExtraDaysView(true);
      if (state.activeView === "mail") openMailing();
      if (MY_VIEWS.includes(state.activeView)) loadMyCard();
      syncViewUI();
    });
  });

  // Request form
  refs.requestForm.addEventListener("submit", (event) => {
    event.preventDefault();
    submitRequest();
  });

  [refs.startDate, refs.endDate].forEach((input) => {
    input.addEventListener("input", updateWorkingDaysPreview);
  });

  // History filters
  [refs.filterStatus, refs.filterEmployee, refs.historyStart, refs.historyEnd].forEach((input) => {
    if (input) input.addEventListener("input", renderHistory);
  });

  refs.exportCsvButton.addEventListener("click", exportCsv);

  // Admin: crea utente
  if (refs.createUserForm) refs.createUserForm.addEventListener("submit", handleCreateUser);

  // Admin: schede dipendente
  bindEmployeeSheetEvents();

  // Period
  refs.periodPreset.addEventListener("change", handlePresetChange);
  refs.periodStart.addEventListener("input", handleCustomPeriodChange);
  refs.periodEnd.addEventListener("input", handleCustomPeriodChange);

  // Calendario team
  document.getElementById("calPrev")?.addEventListener("click", () => shiftCalendar(-1));
  document.getElementById("calNext")?.addEventListener("click", () => shiftCalendar(1));
  document.getElementById("calToday")?.addEventListener("click", () => { state.calYm = ""; renderCalendar(); });
  document.getElementById("calDept")?.addEventListener("change", renderCalendar);
  document.getElementById("calIcs")?.addEventListener("click", exportIcs);
  document.getElementById("costYear")?.addEventListener("change", () => renderCosts(false));
  document.getElementById("bonusYear")?.addEventListener("change", () => renderBonusView(false));
  document.getElementById("extraYear")?.addEventListener("change", () => renderExtraDaysView(false));
  refs.halfDay?.addEventListener("change", updateWorkingDaysPreview);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible" || state.periodPreset === "custom") return;
    if (state.periodEnd !== toISODate(new Date())) handlePresetChange();
  });
}

function switchAuthTab(which) {
  const isLogin = which === "login";
  refs.tabLogin.classList.toggle("is-active", isLogin);
  refs.tabSignup.classList.toggle("is-active", !isLogin);
  refs.loginForm.classList.toggle("hidden", !isLogin);
  refs.signupForm.classList.toggle("hidden", isLogin);
}

// =====================================================================
// AUTH
// =====================================================================

async function handleLogin(event) {
  event.preventDefault();
  if (!supabaseClient) return;

  setStatus(refs.loginStatus, "Accesso in corso…");
  const { error } = await supabaseClient.auth.signInWithPassword({
    email: refs.loginEmail.value.trim(),
    password: refs.loginPassword.value
  });

  if (error) {
    setStatus(refs.loginStatus, friendlyAuthError(error), "error");
  } else {
    setStatus(refs.loginStatus, "");
  }
}

async function handleSignup(event) {
  event.preventDefault();
  if (!supabaseClient) return;

  const name = refs.signupName.value.trim();
  const email = refs.signupEmail.value.trim();
  const password = refs.signupPassword.value;

  if (!name || !email || password.length < 6) {
    setStatus(refs.signupStatus, "Compila tutti i campi (password min. 6 caratteri).", "error");
    return;
  }

  setStatus(refs.signupStatus, "Registrazione in corso…");

  const { data, error } = await supabaseClient.auth.signUp({
    email,
    password,
    options: { data: { full_name: name } }
  });

  if (error) {
    setStatus(refs.signupStatus, friendlyAuthError(error), "error");
    return;
  }

  // Aggiorna full_name nella tabella profiles nel caso il trigger abbia
  // usato il fallback (split email). Se la sessione e' gia' attiva l'RLS lo permette.
  if (data?.user?.id) {
    await supabaseClient
      .from("profiles")
      .update({ full_name: name })
      .eq("id", data.user.id);
  }

  setStatus(
    refs.signupStatus,
    "Registrazione completata. Il tuo account attende l'approvazione di un admin.",
    "success"
  );
  refs.signupForm.reset();
}

async function handleLogout() {
  if (!supabaseClient) return;
  await supabaseClient.auth.signOut();
  setStatus(refs.loginStatus, "Logout eseguito.", "success");
}

function friendlyAuthError(error) {
  const msg = error?.message || "Errore.";
  if (/invalid login/i.test(msg))      return "Email o password errati.";
  if (/already registered/i.test(msg)) return "Questa email è già registrata.";
  if (/rate limit/i.test(msg))         return "Troppi tentativi. Riprova tra qualche minuto.";
  return msg;
}

// =====================================================================
// SESSION HANDLING
// =====================================================================

async function handleSession(session) {
  state.session = session;

  if (!session) {
    resetToAuthScreen();
    return;
  }

  const profile = await loadProfile(session.user.id);

  if (!profile) {
    // trigger non ancora eseguito? ricarico tra un istante
    resetToAuthScreen();
    setStatus(refs.loginStatus,
      "Profilo non trovato. Riprova tra qualche secondo o contatta l'admin.", "error");
    return;
  }

  state.profile = normalizeProfile(profile);

  if (state.profile.status === "pending") {
    showPendingScreen();
    return;
  }

  if (state.profile.status === "disabled") {
    await supabaseClient.auth.signOut();
    setStatus(refs.loginStatus, "Account disattivato. Contatta l'HR.", "error");
    return;
  }

  // active
  showApp();
  state.previewEmployee = false;
  state.activeView = state.profile.role === "admin" ? "dashboard" : "request";
  syncRoleUI();
  syncViewUI();
  await refreshData();
}

function resetToAuthScreen() {
  state.profile = null;
  state.employees = [];
  state.allUsers = [];
  state.requests = [];
  refs.authScreen.classList.remove("hidden");
  refs.pendingScreen.classList.add("hidden");
  refs.appContent.classList.add("hidden");
  refs.logoutButton.classList.add("hidden");
  refs.userChip.textContent = "Non connesso";
  refs.body.classList.remove("role-admin", "role-employee");
  state.previewEmployee = false;
  refs.roleSwitch.classList.add("hidden");
  refs.previewBanner.classList.add("hidden");
  state.previewAsId = "";
  switchAuthTab("login");
}

function showPendingScreen() {
  refs.authScreen.classList.add("hidden");
  refs.appContent.classList.add("hidden");
  refs.pendingScreen.classList.remove("hidden");
  refs.logoutButton.classList.add("hidden");
  refs.pendingName.textContent = state.profile?.fullName || "";
  refs.userChip.textContent = state.profile?.fullName || "";
}

function showApp() {
  refs.authScreen.classList.add("hidden");
  refs.pendingScreen.classList.add("hidden");
  refs.appContent.classList.remove("hidden");
  refs.logoutButton.classList.remove("hidden");
  refs.userChip.textContent = state.profile.fullName;
}

async function loadProfile(userId) {
  const { data, error } = await supabaseClient
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    console.error(error);
    return null;
  }
  return data;
}

function normalizeProfile(profile) {
  return {
    id: profile.id,
    fullName: profile.full_name,
    email: profile.email,
    role: profile.role,
    status: profile.status || "active",
    annualQuota: profile.annual_quota ?? DEFAULT_QUOTA,
    // Funzioni attivabili per utente (colonne create da supabase_modules_notifications.sql;
    // se non esistono ancora restano attive come prima)
    invoicingEnabled: profile.invoicing_enabled !== false,
    // Storico fatture ("Le mie fatture"): nascosto finché l'admin non lo attiva
    invoiceHistoryEnabled: profile.invoice_history_enabled === true,
    expensesEnabled: profile.expenses_enabled !== false,
    emailNotifications: profile.email_notifications !== false,
    modulesAvailable: "invoicing_enabled" in profile
  };
}

// =====================================================================
// DATA FETCH
// =====================================================================

async function refreshData() {
  if (!state.profile) return;
  setStatus(refs.requestStatus, "");

  const [profilesResult, requestsResult] = await Promise.all([
    fetchProfiles(),
    fetchRequests()
  ]);

  if (profilesResult.error) {
    console.error(profilesResult.error);
  } else {
    state.allUsers  = profilesResult.data.map(normalizeProfile);
    state.employees = state.allUsers.filter((u) => u.status === "active");
  }

  if (requestsResult.error) {
    console.error(requestsResult.error);
  } else {
    state.requests = requestsResult.data.map(normalizeRequest);
  }

  if (state.profile.role === "admin") {
    const [payResult, adjResult] = await Promise.all([
      fetchEmployeePay(),
      supabaseClient.from("leave_adjustments").select("employee_id, year, used_offset")
    ]);
    if (payResult.error) {
      console.error(payResult.error);
    } else {
      state.payData = Object.fromEntries(payResult.data.map((r) => [r.employee_id, r]));
    }
    if (adjResult.error) {
      console.error(adjResult.error);
    } else {
      state.leaveAdj = Object.fromEntries(adjResult.data.map((r) => [`${r.employee_id}|${r.year}`, Number(r.used_offset) || 0]));
    }
  }

  if (state.profile.role === "admin") {
    await Promise.all([loadDrafts(), loadRateHistory(), loadBillingYear(new Date().getFullYear()), loadPrevMonthBilling(), loadMonthDays()]);
  }

  populateEmployeeOptions();
  render();

  if (state.profile.role === "admin") await loadPayItems();
}

async function fetchProfiles() {
  return supabaseClient
    .from("profiles")
    .select("*")
    .order("full_name", { ascending: true });
}

async function fetchRequests() {
  return supabaseClient
    .from("leave_requests")
    .select("id, employee_id, type, start_date, end_date, working_days, half_day, status, notes, created_at")
    .order("created_at", { ascending: false });
}

function normalizeRequest(r) {
  return {
    id: r.id,
    employeeId: r.employee_id,
    type: r.type,
    startDate: r.start_date,
    endDate: r.end_date,
    workingDays: Number(r.working_days) || 0,
    halfDay: Boolean(r.half_day),
    status: r.status,
    notes: r.notes || "",
    createdAt: r.created_at
  };
}

// =====================================================================
// PERIOD
// =====================================================================

function hydratePeriodInputs() {
  const today = new Date();
  state.periodStart = `${today.getFullYear()}-01-01`;
  state.periodEnd = toISODate(today);
  refs.periodPreset.value = state.periodPreset;
  refs.periodStart.value = state.periodStart;
  refs.periodEnd.value = state.periodEnd;
  applyPeriodCustomClass();
}

function handlePresetChange() {
  const today = new Date();
  state.periodPreset = refs.periodPreset.value;

  if (state.periodPreset === "currentYear") {
    state.periodStart = `${today.getFullYear()}-01-01`;
    state.periodEnd = toISODate(today);
  } else if (state.periodPreset === "last12Months") {
    const start = new Date(today);
    start.setFullYear(today.getFullYear() - 1);
    start.setDate(start.getDate() + 1);
    state.periodStart = toISODate(start);
    state.periodEnd = toISODate(today);
  }

  refs.periodStart.value = state.periodStart;
  refs.periodEnd.value = state.periodEnd;
  applyPeriodCustomClass();
  render();
}

function handleCustomPeriodChange() {
  state.periodPreset = "custom";
  refs.periodPreset.value = "custom";
  state.periodStart = refs.periodStart.value;
  state.periodEnd = refs.periodEnd.value;
  applyPeriodCustomClass();
  render();
}

function applyPeriodCustomClass() {
  refs.body.classList.toggle("period-custom", state.periodPreset === "custom");
}

// =====================================================================
// ROLE / VIEW UI
// =====================================================================

// Ruolo usato per l'interfaccia: un admin può vedere il portale "come dipendente".
// I permessi reali (dati caricati, funzioni admin) restano quelli del suo profilo.
function uiRole() {
  if (!state.profile) return null;
  return state.profile.role === "admin" && state.previewEmployee ? "employee" : state.profile.role;
}

// Dipendente di cui si sta guardando il portale: se stessi, oppure quello
// scelto dall'admin in "Vista dipendente".
function viewerId() {
  if (!state.profile) return null;
  return state.previewEmployee && state.previewAsId ? state.previewAsId : state.profile.id;
}

function viewerProfile() {
  return getEmployeeById(viewerId()) || state.profile;
}

function setEmployeePreview(on) {
  if (state.profile?.role !== "admin") return;
  state.previewEmployee = Boolean(on);
  state.activeView = state.previewEmployee ? "request" : "dashboard";
  syncRoleUI();
  syncViewUI();
  populateEmployeeOptions();
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// =====================================================================
// LA MIA SCHEDA (dipendente, sola lettura)
// =====================================================================

function myEmployee() {
  const p = viewerProfile();
  return getEmployeeById(p.id) || { id: p.id, fullName: p.fullName, email: p.email, annualQuota: p.annualQuota };
}

async function loadMyCard() {
  if (!supabaseClient || !state.profile) return;
  const me = viewerId();
  setStatus(refs.myStatus, "");
  setStatus(refs.myInvStatus, "");

  if (state.profile.role !== "admin") {
    const [card, adj] = await Promise.all([
      supabaseClient.rpc("my_employee_card"),
      supabaseClient.from("leave_adjustments").select("employee_id, year, used_offset").eq("employee_id", me)
    ]);
    if (card.error) {
      setStatus(refs.myStatus, /my_employee_card|function/i.test(card.error.message)
        ? "La scheda non è ancora disponibile: l'HR deve completare la configurazione del portale."
        : card.error.message, "error");
    } else if (card.data && card.data[0]) {
      state.payData = { ...state.payData, [me]: { employee_id: me, ...card.data[0] } };
    }
    if (!adj.error) adj.data.forEach((r) => { state.leaveAdj[`${r.employee_id}|${r.year}`] = Number(r.used_offset) || 0; });
    await loadRateHistory(me);
  }

  const [val, items] = await Promise.all([
    supabaseClient.from("payslip_validations").select("*")
      .eq("employee_id", me).order("month", { ascending: false }),
    supabaseClient.from("payslip_items").select("id, month, kind, description, days, amount")
      .eq("employee_id", me).order("created_at", { ascending: true })
  ]);
  state.myValidations = val.error ? [] : val.data;
  state.myItems = items.error ? [] : items.data;
  state.myValidations.forEach((v) => {
    state.valDays[`${me}|${v.month.slice(0, 7)}`] = Number(v.worked_days) || 0;
  });
  if (state.profile.role !== "admin") await loadMonthDays(me);
  await loadClaims(me);
  if (state.profile.role !== "admin") await loadDrafts(me);
  renderMyCard();
}

// Simulazione fattura del dipendente loggato per il mese scelto
function mySimData() {
  const me = myEmployee();
  const pay = getPay(me.id);
  if (!state.myMonth) state.myMonth = currentYm();
  const ym = state.myMonth;
  const validation = state.myValidations.find((v) => v.month.slice(0, 7) === ym);
  const saved = state.payItemsAll;
  state.payItemsAll = state.myItems || [];
  const ps = computePayslip(me, pay, ym);
  state.payItemsAll = saved;
  const v = validation || {
    amount: ps.total,
    daily_rate: Math.round(ps.rate * 100) / 100,
    worked_days: ps.worked,
    details: {
      pay_type: ps.payType,
      invoice_number: ps.invoiceNo || nextInvoiceNo(ym, state.myValidations),
      description: ps.description || "",
      base: Math.round(ps.base * 100) / 100,
      items: ps.items.map((i) => ({ kind: i.kind, description: i.description, days: i.days, amount: i.amount }))
    }
  };
  return { me, pay, ym, ps, v, validated: Boolean(validation) };
}

function renderMySim() {
  const body = document.getElementById("mySimBody");
  if (!body || !state.profile) return;
  const { pay, ym, ps, v, validated } = mySimData();
  const d = v.details || {};

  const num = document.getElementById("myInvNumber");
  const desc = document.getElementById("myInvDesc");
  const days = document.getElementById("myInvDays");
  const total = document.getElementById("myInvTotal");
  const keep = (input, value) => { if (document.activeElement !== input) input.value = value; };
  keep(num, validated ? (d.invoice_number || "") : ps.invoiceNo);
  keep(desc, validated ? (d.description || "") : ps.description);
  keep(days, validated ? (d.days_edited ? String(v.worked_days) : "") : (ps.daysEdited ? String(ps.worked) : ""));
  keep(total, validated ? (d.total_edited ? String(v.amount) : "") : (ps.totalEdited ? String(ps.total) : ""));
  num.placeholder = nextInvoiceNo(ym, state.myValidations);
  desc.placeholder = defaultInvoiceDescription(ym, ps.payType !== "fixed");
  days.placeholder = fmtDays(ps.computedWorked);
  total.placeholder = ps.computedTotal.toFixed(2);
  document.getElementById("myInvDaysHint").textContent = `Calcolati: ${fmtDays(ps.computedWorked)} (vuoto = automatico)`;
  document.getElementById("myInvTotalHint").textContent = `Calcolato: ${fmtEur(ps.computedTotal)} (vuoto = automatico)`;
  document.getElementById("myInvDaysWrap").classList.toggle("hidden", ps.payType === "fixed");
  num.disabled = desc.disabled = days.disabled = total.disabled = validated;

  const lines = invoiceLinesEn(v, ym);
  const daysNote = ps.payType === "fixed"
    ? `Salario annuo ${fmtEur(pay.annualSalary)} ÷ 12. Ferie, permessi e malattia non riducono la fattura.`
    : `Giorni lavorativi ${ps.workingDays} − ferie ${fmtDays(ps.ferie)} − permessi ${fmtDays(ps.permessi)} − malattia ${fmtDays(ps.malattia)} = ${fmtDays(ps.computedWorked)} giorni lavorati.`;
  const missing = [!pay.iban && "IBAN", !pay.billingAddress && "indirizzo"].filter(Boolean);

  body.innerHTML = `
    <div class="validation-box ${validated ? "validated" : ""}">
      <div>
        <strong>${validated ? `✓ ${monthName(ym)} validato dall'HR: ${fmtEur(v.amount)}` : `${monthName(ym)}: da validare`}</strong>
        <span class="metric-detail">${validated
          ? "Importo definitivo. Per correggere i dati annulla la validazione: l'HR dovrà validare di nuovo."
          : "Compila numero, descrizione, giorni e importo: l'HR li vede e valida il mese."}</span>
        ${validated && v.sent_at ? `<span class="metric-detail sent-line">✉ Inviata il ${formatDate(v.sent_at)}</span>` : ""}
      </div>
      ${validated ? `<button type="button" class="action-button neutral" data-my-unvalidate="${v.id}">Annulla validazione</button>` : ""}
    </div>
    <div class="table-wrap">
      <table class="payslip-table">
        <thead><tr><th>Descrizione</th><th class="num">Q.tà</th><th class="num">Tariffa</th><th class="num">Importo</th></tr></thead>
        <tbody>
          ${lines.map((l) => `
            <tr>
              <td>${escapeHtml(l.desc)}</td>
              <td class="num">${fmtDays(l.qty)}</td>
              <td class="num">${fmtEur(l.rate)}</td>
              <td class="num">${fmtEur(l.amount)}</td>
            </tr>`).join("")}
        </tbody>
        <tfoot><tr class="pay-total"><td>Totale</td><td></td><td></td><td class="num">${fmtEur(v.amount)}</td></tr></tfoot>
      </table>
    </div>
    <p class="metric-detail">${daysNote} Intestata a ${INVOICE_BILL_TO.name}.</p>
    ${missing.length ? `<p class="dir-warn">Mancano nella tua scheda: ${missing.join(", ")}. Chiedi all'HR di completarla prima di emettere la fattura.</p>` : ""}`;

  const gen = document.getElementById("myGenerate");
  if (gen) gen.disabled = !(Number(v.amount) > 0);
}

async function cancelMyValidation(btn) {
  const v = state.myValidations.find((x) => String(x.id) === String(btn.dataset.myUnvalidate));
  if (!v) return;
  const ym = v.month.slice(0, 7);
  const sentNote = v.sent_at ? `\n\nATTENZIONE: la fattura risulta già inviata il ${formatDate(v.sent_at)}.` : "";
  if (!confirm(`Annullare la validazione di ${monthName(ym)} (${fmtEur(v.amount)})?\n\nPotrai correggere i dati della fattura; poi l'HR dovrà validare di nuovo il mese.${sentNote}`)) return;
  btn.disabled = true;
  const { data, error } = await supabaseClient.from("payslip_validations")
    .delete().eq("id", v.id).eq("employee_id", viewerId()).select("id");
  if (error || !data?.length) {
    btn.disabled = false;
    return setStatus(refs.myInvStatus, error
      ? `Validazione non annullata: ${error.message}`
      : "Validazione non annullata: funzione non ancora attiva, contatta l'HR.", "error");
  }
  // Riporta nei campi i dati che erano stati validati, così si possono correggere
  const d = v.details || {};
  setPayOverride(viewerId(), ym, {
    number: d.invoice_number || "",
    description: d.description || "",
    days: d.days_edited ? String(v.worked_days) : "",
    total: d.total_edited ? String(v.amount) : ""
  });
  await loadMyCard();
  setStatus(refs.myInvStatus, `Validazione di ${monthName(ym)} annullata: ora puoi correggere i dati.`, "success");
}

async function generateMyInvoice(btn) {
  const { me, pay, ym, v } = mySimData();
  if (!(Number(v.amount) > 0)) return;
  btn.disabled = true;
  setStatus(refs.myInvStatus, "");
  try {
    const doc = await buildInvoicePdf({ employee: me, pay, v, ym, template: myInvoiceTemplate(), colors: myInvoiceColors(myInvoiceTemplate()) });
    const surname = (pay.billingName || me.fullName).trim().split(/\s+/).pop().replace(/[^\w-]/g, "");
    doc.save(`${invoiceNumberOf(v, ym).replace(/[^\w.-]+/g, "_")}_${surname}.pdf`);
  } catch (err) {
    setStatus(refs.myInvStatus, `PDF non generato: ${err.message}`, "error");
  } finally {
    btn.disabled = false;
  }
}

// Fatturato degli ultimi N mesi chiusi (mese corrente escluso): importo
// validato dove c'è, altrimenti stima con tutti i giorni lavorativi del
// mese (lun-ven esclusi festivi, dall'inizio contratto) × daily rate.
// Per i compensi fissi la stima è salario annuo ÷ 12.
function myPastRevenue(me, basePay, n) {
  const now = currentYm();
  const out = { total: 0, validated: 0, estimated: 0, estimatedAmount: 0, contract: 0,
    bonus: 0, oneOff: 0, refunds: 0, extraDays: 0, leave: 0, daily: false };
  const r2 = (x) => Math.round(x * 100) / 100;
  for (let i = 1; i <= n; i++) {
    const ym = ymShift(now, -i);
    const pay = payAt(me.id, basePay, ym);
    const { year, start, end } = monthBounds(ym);
    if (pay.contractStart && pay.contractStart > end) continue; // contratto non ancora iniziato
    const effStart = pay.contractStart && pay.contractStart > start ? pay.contractStart : start;
    const daily = pay.payType !== "fixed";

    const v = state.myValidations.find((x) => x.month.slice(0, 7) === ym);

    // Quota da contratto: salario annuo ÷ 12 (pro rata sui giorni lavorativi nel
    // mese di inizio). A giornata si usa la tariffa applicata in quel mese
    // (tariffa × 228 ÷ 12), così un cambio di tariffa non falsa il confronto.
    const full = countWorkingDays(start, end);
    const ratio = full ? countWorkingDays(effStart, end) / full : 1;
    const monthRate = v && Number(v.daily_rate) ? Number(v.daily_rate) : effectiveRate(pay, year);
    // A giornata: giorni ordinari del mese (19, pro rata sui feriali nel mese di
    // inizio contratto) × tariffa: stessa base usata per le ferie non godute
    out.contract += daily && monthRate ? ordinaryDays(pay, ym) * monthRate
      : (Number(pay.annualSalary || 0) / 12) * ratio;

    // Voci del mese: quelle della fattura validata, altrimenti quelle inserite
    const items = v && Array.isArray(v.details?.items) ? v.details.items
      : (state.myItems || []).filter((x) => String(x.month).slice(0, 7) === ym);
    const sumKind = (k) => items.filter((x) => x.kind === k).reduce((t, x) => t + Number(x.amount || 0), 0);
    const bonus = sumKind("Bonus"), oneOff = sumKind("Una tantum"), refunds = sumKind("Rimborso");
    const paidLeave = sumKind("Ferie pagate");
    let amount, worked, rate = effectiveRate(pay, year);
    if (v) {
      if (Number(v.daily_rate)) rate = Number(v.daily_rate);
      amount = Number(v.amount || 0);
      worked = v.worked_days != null && v.worked_days !== "" ? Number(v.worked_days) : countWorkingDays(effStart, end);
      out.validated++;
    } else {
      // Stima a giorni pieni: tutti i giorni lavorativi del mese × daily rate (fisso: annuo ÷ 12), più bonus e rimborsi
      worked = countWorkingDays(effStart, end);
      const base = daily ? worked * effectiveRate(pay, year) : Number(pay.annualSalary || 0) / 12;
      amount = r2(base + bonus + oneOff + refunds + paidLeave);
      if (!(amount > 0)) continue;
      out.estimated++;
      out.estimatedAmount += amount;
    }
    out.total += amount;
    out.bonus += bonus;
    out.oneOff += oneOff;
    out.refunds += refunds;
    out.leave += paidLeave;
    if (daily) {
      const extra = worked - ordinaryDays(pay, ym);
      out.daily = true;
      out.extraDays += extra;
      out.leave += extra * rate;
    }
  }
  out.total = r2(out.total);
  out.estimatedAmount = r2(out.estimatedAmount);
  out.contract = r2(out.contract);
  out.bonus = r2(out.bonus);
  out.oneOff = r2(out.oneOff);
  out.refunds = r2(out.refunds);
  out.extraDays = r2(out.extraDays);
  out.diff = r2(out.total - out.contract);
  // Ferie non godute = giorni fatturati oltre i 19 ordinari al mese × tariffa
  // (negativo = ferie godute oltre la quota). Il resto della differenza sono
  // importi modificati a mano dall'HR o arrotondamenti.
  out.leave = r2(out.leave);
  out.other = r2(out.diff - out.leave - out.bonus - out.oneOff - out.refunds);
  return out;
}

function renderMyCard() {
  if (!refs.myCard || !state.profile) return;
  const me = myEmployee();
  const hasCard = Boolean(state.payData[me.id]);
  const pay = getPay(me.id);
  const fixed = pay.payType === "fixed";
  const year = new Date().getFullYear();
  const lb = computeLeaveBalance(me, pay, year);
  const dash = (v) => (v ? escapeHtml(v) : `<span class="muted">-</span>`);
  // Saldo ferie: ogni anno riparte dalla quota (33 gg), senza riporto. Si possono
  // consultare gli anni passati dal 2026 (o dall'inizio contratto) in poi.
  const firstLeaveYear = Math.max(DAYS_LEAVE_YEAR, pay.contractStart ? Number(pay.contractStart.slice(0, 4)) : year);
  const leaveYears = [];
  for (let y = year; y >= Math.min(firstLeaveYear, year); y--) leaveYears.push(y);
  const leaveYear = leaveYears.includes(state.myLeaveYear) ? state.myLeaveYear : year;
  const lbY = leaveYear === year ? lb : computeLeaveBalance(me, pay, leaveYear);
  const pastYear = leaveYear < year;
  const pct = lbY.total ? Math.min(100, Math.round((lbY.used / lbY.total) * 100)) : 0;

  // Salario effettivamente generato nell'anno: somma delle fatture validate
  const generated = state.myValidations.filter((v) => v.month.startsWith(String(year)));
  const generatedTotal = generated.reduce((s, v) => s + Number(v.amount || 0), 0);
  let generatedKpi = `<div><span class="metric-label">Generato ${year}</span><strong>${fmtEur(generatedTotal)}</strong>
       <span class="metric-detail">${generated.length} ${generated.length === 1 ? "mese validato" : "mesi validati"}</span></div>`;
  const invOn = viewerProfile().invoicingEnabled !== false;
  const expOn = viewerProfile().expensesEnabled !== false;
  // Storico fatture: visibile solo se attivato dall'admin (l'admin fuori da "Vista dipendente" lo vede sempre)
  const histOn = viewerProfile().invoiceHistoryEnabled === true ||
    (state.profile.role === "admin" && !state.previewEmployee);
  if (!invOn || !histOn) generatedKpi = "";
  const revN = [3, 6, 9, 12].includes(state.myRevMonths) ? state.myRevMonths : 12;
  const rev = myPastRevenue(me, pay, revN);
  const revKpi = `<div class="my-rev-kpi"><span class="metric-label">Fatturato ultimi
      <select id="myRevMonths" aria-label="Periodo">${[3, 6, 9, 12].map((n) =>
        `<option value="${n}"${n === revN ? " selected" : ""}>${n}</option>`).join("")}</select> mesi</span>
      <strong>${fmtEur(rev.total)}</strong>
      <span class="metric-detail">${rev.validated} ${rev.validated === 1 ? "validato" : "validati"}${rev.estimated
        ? ` · ${rev.estimated} ${rev.estimated === 1 ? "stimato" : "stimati"} a giorni pieni (${fmtEur(rev.estimatedAmount)})` : ""}</span>
      ${rev.contract > 0 ? `<span class="my-rev-diff ${rev.diff >= 0 ? "is-up" : "is-down"}">${rev.diff >= 0 ? "+" : "−"}${fmtEur(Math.abs(rev.diff))}
        <span class="metric-detail">rispetto al contratto nello stesso periodo (${fmtEur(rev.contract)})</span></span>
      <span class="my-rev-split">
        <span><span class="metric-detail">Ferie non godute${rev.daily ? ` (${rev.extraDays >= 0 ? "+" : "−"}${fmtDays(Math.abs(rev.extraDays))} gg)` : ""}</span>
          <b class="${rev.leave >= 0 ? "is-up" : "is-down"}">${rev.leave >= 0 ? "+" : "−"}${fmtEur(Math.abs(rev.leave))}</b></span>
        ${rev.bonus ? `<span><span class="metric-detail">Bonus</span><b class="is-up">+${fmtEur(rev.bonus)}</b></span>` : ""}
        ${rev.oneOff ? `<span><span class="metric-detail">Una tantum</span><b class="is-up">+${fmtEur(rev.oneOff)}</b></span>` : ""}
        ${rev.refunds ? `<span><span class="metric-detail">Rimborsi spese</span><b>+${fmtEur(rev.refunds)}</b></span>` : ""}
        ${Math.abs(rev.other) >= 1 ? `<span><span class="metric-detail">Altro (totale fattura modificato a mano)</span><b class="${rev.other >= 0 ? "is-up" : "is-down"}">${rev.other >= 0 ? "+" : "−"}${fmtEur(Math.abs(rev.other))}</b></span>` : ""}
      </span>` : ""}</div>`;
  const kpis = hasCard ? (fixed
    ? `<div><span class="metric-label">Salario annuo da contratto</span><strong>${pay.annualSalary ? fmtEur(pay.annualSalary) : "-"}</strong></div>
       ${revKpi}
       ${generatedKpi}`
    : `<div><span class="metric-label">Daily rate</span><strong>${pay.dailyRate ? fmtEur(pay.dailyRate) : "-"}</strong></div>
       <div><span class="metric-label">Salario annuo da contratto</span><strong>${pay.annualSalary ? fmtEur(pay.annualSalary) : "-"}</strong></div>
       ${revKpi}
       ${generatedKpi}`) : generatedKpi;

  // "Le mie fatture": tutti i 12 mesi dell'anno corrente con giorni lavorativi
  // da calendario italiano (lun-ven esclusi festivi) e giorni lavorati/fatturati.
  const yearStr = String(year);
  const nowYm = currentYm();
  const valByYm = {};
  state.myValidations.forEach((v) => { valByYm[v.month.slice(0, 7)] ??= v; });
  const yearRows = Array.from({ length: 12 }, (_, i) => {
    const ym = `${yearStr}-${String(i + 1).padStart(2, "0")}`;
    const d = monthDaysInfo(me.id, pay, ym);
    return { ym, d, calDays: d.workable, worked: d.worked, v: valByYm[ym] || null };
  });
  const olderRows = state.myValidations
    .filter((v) => !v.month.startsWith(yearStr))
    .map((v) => {
      const ym = v.month.slice(0, 7);
      const d = monthDaysInfo(me.id, pay, ym);
      return { ym, d, calDays: d.workable, worked: d.worked, v };
    });
  const billed = yearRows.filter((r) => r.v);
  const yearTotal = billed.reduce((s, r) => s + Number(r.v.amount || 0), 0);
  // Totale giorni: solo mesi validati o con giorni lavorati inseriti dall'HR
  const counted = yearRows.filter((r) => r.d.counted);
  const yearWorked = counted.reduce((s, r) => s + Number(r.worked || 0), 0);
  const yearCalBilled = counted.reduce((s, r) => s + r.calDays, 0);
  const editedMark = (on, what) => on ? ` <span class="days-edited-mark" title="${what} modificati dall'HR">*</span>` : "";

  const invoiceRow = ({ ym, d, calDays, worked, v }) => {
    if (!v) {
      const future = ym > nowYm;
      return `
        <tr class="${future ? "muted" : ""}">
          <td>${monthName(ym)}</td>
          <td class="num">${fmtDays(calDays)}${editedMark(d.workableEdited, "Giorni lavorabili")}</td>
          <td class="num">${worked != null ? `${fmtDays(worked)}${editedMark(d.workedEdited, "Giorni lavorati")}` : `<span class="muted">-</span>`}</td>
          <td><span class="muted">-</span></td>
          <td class="num"><span class="muted">-</span></td>
          <td><span class="muted">${future ? "Da maturare" : "Non fatturata"}</span></td>
          <td></td>
        </tr>`;
    }
    return `
      <tr>
        <td>${monthName(ym)}</td>
        <td class="num">${fmtDays(calDays)}${editedMark(d.workableEdited, "Giorni lavorabili")}</td>
        <td class="num">${fmtDays(worked)}${editedMark(d.workedEdited, "Giorni lavorati")}</td>
        <td>${escapeHtml(invoiceNumberOf(v, ym))}</td>
        <td class="num">${fmtEur(v.amount)}</td>
        <td>${v.sent_at
          ? `<span class="badge Approved">Inviata</span> <span class="dir-sub">il ${formatDate(v.sent_at)}</span>`
          : `<span class="badge neutral">Validata</span>`}</td>
        <td class="num"><button type="button" class="ghost-button" data-my-pdf="${v.id}">Scarica PDF</button></td>
      </tr>`;
  };

  const invoices = `
    <div class="table-wrap">
      <table class="my-invoices">
        <thead><tr>
          <th>Mese</th>
          <th class="num" title="Lun-ven esclusi i festivi nazionali italiani">Giorni lavorativi</th>
          <th class="num">Giorni lavorati / fatturati</th>
          <th>N. fattura</th><th class="num">Importo</th><th>Stato</th><th></th>
        </tr></thead>
        <tbody>
          ${yearRows.map(invoiceRow).join("")}
        </tbody>
        <tfoot>
          <tr>
            <td>Totale ${year}</td>
            <td class="num">${counted.length ? fmtDays(yearCalBilled) : "-"}</td>
            <td class="num">${counted.length ? fmtDays(yearWorked) : "-"}</td>
            <td colspan="4"><span class="muted">Solo mesi validati: ${counted.length} ${counted.length === 1 ? "mese" : "mesi"}</span></td>
          </tr>
        </tfoot>
        ${olderRows.length ? `
        <tbody>
          <tr><td colspan="7" class="my-inv-sep">Anni precedenti</td></tr>
          ${olderRows.map(invoiceRow).join("")}
        </tbody>` : ""}
      </table>
    </div>
    <p class="metric-detail">Giorni lavorativi: lunedì-venerdì secondo il calendario italiano, esclusi i festivi nazionali. Giorni lavorati: quelli indicati nella fattura validata. Il totale anno considera solo i mesi validati. * = valore modificato dall'HR.${year === DAYS_LEAVE_YEAR ? ` Nel ${year} le ferie godute sono la differenza tra giorni lavorabili e giorni lavorati di questi mesi.` : ""}</p>`;

  refs.myCard.innerHTML = `
    <article class="card emp-identity">
      <div>
        <h2>${escapeHtml(me.fullName)}</h2>
        <p class="meta-line">${[pay.jobTitle, pay.department, me.email, pay.contractStart ? `dal ${formatDate(pay.contractStart)}` : null]
          .filter(Boolean).map(escapeHtml).join(" · ")}</p>
      </div>
      <div class="emp-kpis">
        ${kpis}
        <div><span class="metric-label">Ferie residue</span><strong>${fmtDays(lb.remaining)} gg</strong></div>
      </div>
    </article>

    ${hasCard ? "" : `<article class="card empty-state">La tua scheda contrattuale non è ancora stata compilata dall'HR.</article>`}

    <article class="card">
        <div class="card-head"><h3>Saldo ferie <span class="muted">${leaveYear}</span></h3>
          ${leaveYears.length > 1 ? `<label class="inv-template-pick"><span>Anno</span><select id="myLeaveYear">${leaveYears.map((y) =>
            `<option value="${y}"${y === leaveYear ? " selected" : ""}>${y}</option>`).join("")}</select></label>` : ""}</div>
        ${pastYear ? `<p class="metric-detail">Anno chiuso: le ferie non godute non passano all'anno successivo, che riparte da ${lb.quota} giorni.</p>` : ""}
        <div class="leave-grid">
          <div class="metric-card"><span class="metric-label">Totale spettante</span><strong class="metric-value">${fmtDays(lbY.total)} gg</strong>
            <span class="metric-detail">${lbY.months < 12 ? `Pro-rata ${lbY.months}/12 di ${lbY.quota} gg` : `Quota annua ${lbY.quota} gg`}</span></div>
          <div class="metric-card"><span class="metric-label">Godute</span><strong class="metric-value">${fmtDays(lbY.used)} gg</strong><span class="metric-detail">${lbY.daysMode ? `Lavorabili − lavorati (${lbY.daysMonths} ${lbY.daysMonths === 1 ? "mese" : "mesi"})` : "Ferie approvate"}</span></div>
          <div class="metric-card"><span class="metric-label">In attesa</span><strong class="metric-value">${fmtDays(lbY.pending)} gg</strong><span class="metric-detail">Da approvare</span></div>
          <div class="metric-card"><span class="metric-label">${pastYear ? "Non godute" : "Residue"}</span><strong class="metric-value ${lbY.remaining < 0 ? "negative" : ""}">${fmtDays(lbY.remaining)} gg</strong><span class="metric-detail">Totale − godute</span></div>
        </div>
        <div class="progress-track"><div class="progress-bar" style="width:${pct}%"></div></div>
        <p class="metric-detail">Altre assenze approvate nell'anno: Permessi ${fmtDays(lbY.permessi)} gg · Malattia ${fmtDays(lbY.malattia)} gg</p>
      </article>`;

  if (refs.myInvoices) {
    refs.myInvoices.innerHTML = invOn ? `
    <article class="card" id="mySimCard">
      <div class="card-head">
        <h3>Simula / genera fattura</h3>
        <div class="payslip-tools">
          <input type="month" id="myMonth" value="${state.myMonth || currentYm()}" />
          <label class="inv-template-pick"><span>Modello</span>
            <select id="myTemplate">${Object.entries(INVOICE_TEMPLATES).map(([k, t]) =>
              `<option value="${k}"${k === myInvoiceTemplate() ? " selected" : ""}>${t.label}</option>`).join("")}</select>
          </label>
          <span class="inv-color-pick" title="Colori del modello scelto">
            <span>Colori</span>
            <input type="color" id="myColorA" value="${myInvoiceColors(myInvoiceTemplate()).a}" aria-label="Colore principale" title="Colore principale: intestazione e tabella" />
            <input type="color" id="myColorB" value="${myInvoiceColors(myInvoiceTemplate()).b}" aria-label="Colore secondario" title="Colore secondario: box del totale e dettagli" />
            <button type="button" class="link-button" id="myColorReset" title="Torna ai colori originali del modello">Ripristina</button>
          </span>
          <button type="button" class="ghost-button" id="myPreview">Anteprima</button>
          <button type="button" class="primary-button" id="myGenerate">Genera fattura</button>
        </div>
      </div>
      <form class="pay-item-form pay-invoice-form" autocomplete="off" onsubmit="return false">
        <label>
          <span>Numero fattura</span>
          <input type="text" id="myInvNumber" />
        </label>
        <label class="grow">
          <span>Descrizione attività</span>
          <input type="text" id="myInvDesc" />
        </label>
        <label id="myInvDaysWrap">
          <span>Giorni lavorati</span>
          <input type="number" id="myInvDays" min="0" max="31" step="0.5" />
          <small class="metric-detail" id="myInvDaysHint"></small>
        </label>
        <label>
          <span>Importo totale (€)</span>
          <input type="number" id="myInvTotal" min="0" step="0.01" />
          <small class="metric-detail" id="myInvTotalHint"></small>
        </label>
      </form>
      <div id="mySimBody"></div>
    </article>

      ${myBillingCardMarkup(me, pay, dash)}

    ${histOn ? `<article class="card">
      <div class="card-head">
        <h3>Le mie fatture</h3>
        <span class="muted">Totale ${year}: ${fmtEur(yearTotal)}</span>
      </div>
      ${invoices}
    </article>` : ""}` : `<article class="card empty-state">La fatturazione non è attiva per il tuo account.</article>`;
  }
  if (refs.myExpenses) {
    refs.myExpenses.innerHTML = expOn
      ? expensesCardMarkup(me.id, state.myItems || [], false) // vista dipendente: niente modifica del totale
      : `<article class="card empty-state">I rimborsi spese non sono attivi per il tuo account.</article>`;
  }
  renderMySim();
}

// "Dati di fatturazione" nel tab Fatture del dipendente: lettura + modifica dei propri dati
function myBillingCardMarkup(me, pay, dash) {
  // In "Vista dipendente" su un altro utente l'admin non può salvare al suo posto (la modifica va sul proprio profilo)
  const canEdit = viewerId() === state.profile.id;
  const v = (x) => escapeHtml(x || "");
  if (canEdit && state.myBillingEditing) {
    return `
      <article class="card">
        <div class="card-head"><h3>Dati di fatturazione</h3></div>
        <form id="myBillingForm" class="pay-item-form my-billing-form" autocomplete="off">
          <label class="grow"><span>Intestatario (nome e cognome)</span><input name="billing_name" maxlength="200" value="${v(pay.billingName || me.fullName)}" /></label>
          <label class="grow"><span>Email per le fatture</span><input type="email" name="billing_email" maxlength="200" value="${v(pay.billingEmail || me.email)}" /></label>
          <label class="full"><span>Indirizzo</span><textarea name="billing_address" rows="2" maxlength="500" placeholder="Via, numero civico, CAP, città, provincia, paese">${v(pay.billingAddress)}</textarea></label>
          <label class="grow"><span>P.IVA / C.F.</span><input name="tax_id" maxlength="40" value="${v(pay.taxId)}" /></label>
          <label class="grow"><span>Intestatario conto</span><input name="bank_holder" maxlength="200" value="${v(pay.bankHolder)}" /></label>
          <label class="grow"><span>Banca</span><input name="bank_name" maxlength="200" value="${v(pay.bankName)}" /></label>
          <label class="grow"><span>IBAN</span><input name="iban" maxlength="42" value="${v(pay.iban ? formatIban(pay.iban) : "")}" /></label>
          <label><span>BIC / SWIFT</span><input name="bic_swift" maxlength="20" value="${v(pay.bic)}" /></label>
          <div class="full my-billing-actions">
            <button type="submit" class="primary-button">Salva</button>
            <button type="button" class="ghost-button" id="myBillingCancel">Annulla</button>
          </div>
        </form>
        <p class="status-message" id="myBillingStatus"></p>
        <p class="metric-detail">I nuovi dati compaiono sulle fatture generate da ora in poi.</p>
      </article>`;
  }
  return `
      <article class="card">
        <div class="card-head"><h3>Dati di fatturazione</h3>
          ${canEdit
            ? `<button type="button" class="ghost-button" id="myBillingEdit">Modifica</button>`
            : `<button type="button" class="ghost-button" disabled title="Il dipendente vede questo pulsante e può modificare i propri dati. In Vista dipendente non puoi salvare al suo posto: usa la sua scheda in Dipendenti.">Modifica</button>`}</div>
        <dl class="my-dl">
          <dt>Intestatario</dt><dd>${dash(pay.billingName || me.fullName)}</dd>
          <dt>Indirizzo</dt><dd>${dash(pay.billingAddress)}</dd>
          <dt>P.IVA / C.F.</dt><dd>${dash(pay.taxId)}</dd>
          <dt>Email fatture</dt><dd>${dash(pay.billingEmail || me.email)}</dd>
          <dt>Intestatario conto</dt><dd>${dash(pay.bankHolder || pay.billingName)}</dd>
          <dt>Banca</dt><dd>${dash(pay.bankName)}</dd>
          <dt>IBAN</dt><dd>${pay.iban ? escapeHtml(formatIban(pay.iban)) : `<span class="muted">-</span>`}</dd>
          <dt>BIC / SWIFT</dt><dd>${dash(pay.bic)}</dd>
        </dl>
        <p class="status-message" id="myBillingStatus"></p>
        <p class="metric-detail">${canEdit ? "Controlla che i dati siano corretti: puoi aggiornarli con Modifica." : "Anteprima: il dipendente vede il pulsante Modifica attivo e può aggiornare da solo questi dati. Da qui non puoi salvarli al suo posto: per farlo usa la sua scheda in Dipendenti."}</p>
      </article>`;
}

async function saveMyBilling(form) {
  const f = Object.fromEntries(new FormData(form).entries());
  const status = document.getElementById("myBillingStatus");
  const iban = normalizeIban(f.iban);
  if (iban && !isValidIban(iban)) return setStatus(status, "IBAN non valido: controlla di averlo copiato per intero.", "error");
  const btn = form.querySelector("button[type=submit]");
  btn.disabled = true;
  setStatus(status, "Salvataggio...");
  const { error } = await supabaseClient.rpc("update_my_billing", {
    p_billing_name: f.billing_name.trim(),
    p_billing_email: f.billing_email.trim(),
    p_billing_address: f.billing_address.trim(),
    p_tax_id: f.tax_id.trim(),
    p_bank_holder: f.bank_holder.trim(),
    p_bank_name: f.bank_name.trim(),
    p_iban: iban,
    p_bic_swift: f.bic_swift.trim()
  });
  btn.disabled = false;
  if (error) {
    return setStatus(status, /update_my_billing|function/i.test(error.message) && !/non valid|troppo lungo|non e' attiva/i.test(error.message)
      ? "La modifica non è ancora disponibile: l'HR deve completare la configurazione del portale."
      : error.message, "error");
  }
  state.myBillingEditing = false;
  if (state.profile.role === "admin") await refreshData();
  await loadMyCard();
  setStatus(document.getElementById("myBillingStatus"), "Dati di fatturazione aggiornati.", "success");
}

async function downloadMyInvoice(id, btn) {
  const v = state.myValidations.find((x) => String(x.id) === String(id));
  if (!v) return;
  const me = myEmployee();
  const pay = getPay(me.id);
  const ym = v.month.slice(0, 7);
  btn.disabled = true;
  try {
    const doc = await buildInvoicePdf({ employee: me, pay, v, ym, template: myInvoiceTemplate(), colors: myInvoiceColors(myInvoiceTemplate()) });
    const surname = (pay.billingName || me.fullName).trim().split(/\s+/).pop().replace(/[^\w-]/g, "");
    doc.save(`${invoiceNumberOf(v, ym).replace(/[^\w.-]+/g, "_")}_${surname}.pdf`);
  } catch (err) {
    setStatus(refs.myInvStatus, `PDF non generato: ${err.message}`, "error");
  } finally {
    btn.disabled = false;
  }
}

function populateEmployeeOptions() {
  if (!state.profile) return;

  const visible = uiRole() === "admin"
    ? state.employees
    : state.employees.filter((e) => e.id === viewerId());

  const options = visible
    .map((e) => `<option value="${e.id}">${escapeHtml(e.fullName)}</option>`)
    .join("");

  refs.employeeSelect.innerHTML = options;
  if (refs.filterEmployee) {
    refs.filterEmployee.innerHTML = `<option value="all">Tutti</option>${options}`;
  }

  if (uiRole() !== "admin") {
    refs.employeeSelect.value = viewerId();
    refs.employeeSelect.disabled = true;
  } else {
    refs.employeeSelect.disabled = false;
  }
}

function syncRoleUI() {
  const role = uiRole();
  const isRealAdmin = state.profile?.role === "admin";
  refs.roleSwitch.classList.toggle("hidden", !isRealAdmin);
  refs.roleSwitch.textContent = state.previewEmployee ? "Torna ad admin" : "Vista dipendente";
  refs.previewBanner.classList.toggle("hidden", !(isRealAdmin && state.previewEmployee));
  if (isRealAdmin && state.previewEmployee) {
    if (state.previewAsId && !getEmployeeById(state.previewAsId)) state.previewAsId = "";
    const current = viewerId();
    refs.previewAs.innerHTML = [...state.employees]
      .sort((a, b) => a.fullName.localeCompare(b.fullName, "it"))
      .map((e) => `<option value="${e.id}" ${e.id === current ? "selected" : ""}>${escapeHtml(e.fullName)}${e.id === state.profile.id ? " (tu)" : ""}</option>`)
      .join("");
    const self = current === state.profile.id;
    refs.previewText.innerHTML = `<strong>Vista dipendente</strong> · stai vedendo il portale come lo vede ${self ? "un dipendente, con i tuoi dati" : `<strong>${escapeHtml(viewerProfile().fullName)}</strong>`}. Le richieste inviate sono reali${self ? "" : " e a suo nome"}.`;
  }
  const allowed = role === "admin"
    ? ["dashboard", "approvals", "history", "team", "calendar", "costs", "bonus", "extradays", "employees", "users"]
    : ["request", "mycard", "history",
       ...(viewerProfile().invoicingEnabled !== false ? ["myinvoices"] : []),
       ...(viewerProfile().expensesEnabled !== false ? ["myexpenses"] : [])];
  refs.body.classList.toggle("no-invoicing", role === "employee" && viewerProfile().invoicingEnabled === false);
  refs.body.classList.toggle("no-expenses", role === "employee" && viewerProfile().expensesEnabled === false);

  if (role && !allowed.includes(state.activeView)) {
    state.activeView = role === "admin" ? "dashboard" : "request";
  }

  refs.body.classList.toggle("role-admin", role === "admin");
  refs.body.classList.toggle("role-employee", role === "employee");
}

function syncViewUI() {
  refs.navButtons.forEach((b) => {
    b.classList.toggle("is-active", b.dataset.viewTarget === state.activeView);
  });
  refs.panels.forEach((p) => {
    p.classList.toggle("is-active", p.dataset.view === state.activeView);
  });
  syncNavScroll(true);
}

// Menu su telefono: porta in vista la voce attiva e toglie la sfumatura a fine scorrimento
function syncNavScroll(center) {
  document.querySelectorAll(".main-nav").forEach((nav) => {
    if (!nav.dataset.scrollWired) {
      nav.dataset.scrollWired = "1";
      nav.addEventListener("scroll", () => syncNavScroll(false), { passive: true });
    }
    const active = nav.querySelector(".nav-item.is-active");
    if (center && active && nav.scrollWidth > nav.clientWidth) {
      nav.scrollLeft = active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2;
    }
    nav.classList.toggle("at-end", nav.scrollLeft + nav.clientWidth >= nav.scrollWidth - 4);
  });
}

// =====================================================================
// RENDER
// =====================================================================

function render() {
  renderMetrics();
  renderAlerts();
  renderPendingLists();
  renderHistory();
  renderTeam();
  renderCalendar();
  renderUsers();
  renderEmployeeSheet();
  renderQuotaChip();
  if (MY_VIEWS.includes(state.activeView)) renderMyCard();
  updateWorkingDaysPreview();
  updateBadges();
}

function updateBadges() {
  const pendingReq = state.requests.filter((r) => r.status === "Pending").length;
  refs.pendingBadge.textContent = pendingReq;
  refs.pendingBadge.classList.toggle("hidden", pendingReq === 0);

  const pendingUsr = state.allUsers.filter((u) => u.status === "pending").length;
  refs.usersBadge.textContent = pendingUsr;
  refs.usersBadge.classList.toggle("hidden", pendingUsr === 0);
}

function getEmployeeById(id) {
  return state.allUsers.find((u) => u.id === id);
}

function getActivePeriod() {
  return {
    start: refs.periodStart.value || state.periodStart,
    end:   refs.periodEnd.value   || state.periodEnd
  };
}

function requestOverlapsPeriod(req, period) {
  if (!period.start || !period.end) return true;
  return !(req.endDate < period.start || req.startDate > period.end);
}

function getRequestsInPeriod() {
  const period = getActivePeriod();
  return state.requests.filter((r) => requestOverlapsPeriod(r, period));
}

function renderMetrics() {
  if (!refs.metricsGrid) return;
  const scoped = getRequestsInPeriod();
  const approved = scoped.filter((r) => r.status === "Approved");
  const pending  = scoped.filter((r) => r.status === "Pending");
  const rejected = scoped.filter((r) => r.status === "Rejected");
  const totalDays = approved.reduce((s, r) => s + r.workingDays, 0);
  const employeesOnLeave = new Set(approved.map((r) => r.employeeId)).size;

  const metrics = [
    { label: "Richieste totali",     value: scoped.length,       detail: "Nel periodo selezionato" },
    { label: "Pendenti",             value: pending.length,       detail: "In attesa di decisione" },
    { label: "Giorni approvati",     value: fmtDays(totalDays),            detail: "Solo giorni lavorativi" },
    { label: "Dipendenti coinvolti", value: employeesOnLeave,     detail: "Con ferie approvate" },
    { label: "Rifiutate",            value: rejected.length,      detail: "Richieste respinte" }
  ];

  refs.metricsGrid.innerHTML = "";
  metrics.forEach((m) => {
    const card = refs.metricTemplate.content.firstElementChild.cloneNode(true);
    card.querySelector(".metric-label").textContent  = m.label;
    card.querySelector(".metric-value").textContent  = m.value;
    card.querySelector(".metric-detail").textContent = m.detail;
    refs.metricsGrid.appendChild(card);
  });
}

function renderAlerts() {
  const box = document.getElementById("dashAlerts");
  if (!box || state.profile?.role !== "admin") return;
  const today = new Date();
  const blocks = [];

  // 5. Chiusura del mese precedente (primi 10 giorni del mese)
  const prev = new Date(today.getFullYear(), today.getMonth() - 1, 1, 12);
  const prevYm = `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, "0")}`;
  const pv = state.prevMonth?.ym === prevYm ? state.prevMonth.validations : null;
  if (today.getDate() <= 10 && pv) {
    const active = state.employees.filter((e) => !getPay(e.id).contractStart || getPay(e.id).contractStart <= monthBounds(prevYm).end);
    const validated = active.filter((e) => pv.some((v) => v.employee_id === e.id));
    const sent = active.filter((e) => pv.some((v) => v.employee_id === e.id && v.sent_at));
    const missing = active.filter((e) => { const p = getPay(e.id); return !p.iban || !(p.payType === "fixed" ? p.annualSalary : p.dailyRate); });
    const done = validated.length === active.length && sent.length === active.length;
    const check = (ok, text) => `<li class="${ok ? "ok" : ""}">${ok ? "✓" : "○"} ${text}</li>`;
    blocks.push(`<article class="alert-card ${done ? "is-done" : ""}">
      <header><strong>Chiusura ${monthName(prevYm).toLowerCase()}</strong>
        <button class="link-button" data-view-target="employees" type="button">Apri Dipendenti →</button></header>
      <ul class="checklist">
        ${check(validated.length === active.length, `Fatture validate: ${validated.length}/${active.length}`)}
        ${check(sent.length === active.length, `Fatture inviate: ${sent.length}/${active.length}`)}
        ${check(!missing.length, missing.length ? `Dati mancanti: ${missing.map((e) => escapeHtml(e.fullName)).join(", ")}` : "Schede complete")}
      </ul></article>`);
  }

  // 1. Ferie in scadenza (da ottobre): nessun riporto all'anno successivo
  if (today.getMonth() >= 9) {
    const year = today.getFullYear();
    const left = countWorkingDays(toISODate(today), `${year}-12-31`);
    const rows = state.employees
      .map((e) => ({ e, lb: computeLeaveBalance(e, getPay(e.id), year) }))
      .filter((x) => x.lb.remaining - x.lb.pending >= 5)
      .sort((a, b) => b.lb.remaining - a.lb.remaining);
    if (rows.length) {
      blocks.push(`<article class="alert-card warn">
        <header><strong>Ferie in scadenza il 31/12</strong><span class="muted">restano ${left} giorni lavorativi nell'anno</span></header>
        <ul class="checklist">${rows.map(({ e, lb }) => {
          const free = lb.remaining - lb.pending;
          return `<li class="${free > left ? "bad" : ""}">${escapeHtml(e.fullName)}: <strong>${fmtDays(free)} gg</strong> da pianificare${lb.pending ? ` (+${fmtDays(lb.pending)} in attesa)` : ""}${free > left ? " · non bastano i giorni rimasti" : ""}</li>`;
        }).join("")}</ul></article>`);
    }
  }

  box.innerHTML = blocks.join("");
  box.classList.toggle("hidden", !blocks.length);
  box.querySelectorAll("[data-view-target]").forEach((b) => b.addEventListener("click", () => {
    state.activeView = b.dataset.viewTarget; syncViewUI(); if (state.activeView === "employees") openDirectory();
  }));
}

async function loadPrevMonthBilling() {
  const t = new Date();
  const prev = new Date(t.getFullYear(), t.getMonth() - 1, 1, 12);
  const ym = `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, "0")}`;
  const { data, error } = await supabaseClient.from("payslip_validations")
    .select("employee_id, month, amount, sent_at").eq("month", `${ym}-01`);
  state.prevMonth = { ym, validations: error ? [] : data };
}

function renderPendingLists() {
  const pending = state.requests
    .filter((r) => r.status === "Pending")
    .sort((a, b) => a.startDate.localeCompare(b.startDate));

  refs.pendingList.innerHTML = pending.length
    ? pending.slice(0, 5).map((r) => requestCardMarkup(r, false)).join("")
    : emptyStateMarkup("Nessuna richiesta pendente.");

  refs.approvalQueue.innerHTML = pending.length
    ? pending.map((r) => requestCardMarkup(r, true)).join("")
    : emptyStateMarkup("La coda approvazioni è vuota.");

  refs.approvalQueue.querySelectorAll("[data-action]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (btn.dataset.action === "Partial") return openPartialDialog(btn.dataset.id, "approve");
      await updateRequestStatus(btn.dataset.id, btn.dataset.action);
    });
  });
}

function requestCardMarkup(request, withActions) {
  const employee = getEmployeeById(request.employeeId);
  const name = employee?.fullName || "Dipendente";
  const sub = employee?.email || "";
  return `
    <article class="request-item">
      <div class="request-item-head">
        <div>
          <h4>${escapeHtml(name)}</h4>
          <p class="meta-line">${escapeHtml(request.type)} · ${formatDate(request.startDate)} → ${formatDate(request.endDate)}</p>
          <p class="meta-line">${request.halfDay ? "Mezza giornata" : `${fmtDays(request.workingDays)} giorni lavorativi`}${sub ? ` · ${escapeHtml(sub)}` : ""}</p>
          ${withActions ? conflictNote(request) : ""}
          ${request.notes ? `<p class="meta-line">📝 ${escapeHtml(request.notes)}</p>` : ""}
        </div>
        <span class="badge ${request.status}">${STATUS_LABEL[request.status] || request.status}</span>
      </div>
      ${withActions ? `
        <div class="request-actions">
          <button class="action-button approve" data-id="${request.id}" data-action="Approved">Approva</button>
          ${request.halfDay ? "" : `<button class="action-button neutral" data-id="${request.id}" data-action="Partial">Approva parzialmente</button>`}
          <button class="action-button reject"  data-id="${request.id}" data-action="Rejected">Rifiuta</button>
        </div>` : ""}
    </article>
  `;
}

// Colleghi dello stesso reparto assenti (approvati o in attesa) nelle stesse date
function requestConflicts(request) {
  const dept = getPay(request.employeeId).department;
  if (!dept) return [];
  return state.requests.filter((r) =>
    r.id !== request.id && r.employeeId !== request.employeeId &&
    (r.status === "Approved" || r.status === "Pending") &&
    r.startDate <= request.endDate && r.endDate >= request.startDate &&
    getPay(r.employeeId).department === dept);
}

function conflictNote(request) {
  const c = requestConflicts(request);
  if (!c.length) return "";
  const dept = getPay(request.employeeId).department;
  return `<p class="conflict-note">⚠ Nello stesso reparto (${escapeHtml(dept)}) è già assente: ${c.map((r) =>
    `${escapeHtml(getEmployeeById(r.employeeId)?.fullName || "?")} (${formatDate(r.startDate)} → ${formatDate(r.endDate)}${r.status === "Pending" ? ", in attesa" : ""})`).join("; ")}</p>`;
}

function emptyStateMarkup(text) {
  return `<p class="empty-state">${escapeHtml(text)}</p>`;
}

const STATUS_LABEL = { Pending: "In attesa", Approved: "Approvata", Rejected: "Rifiutata", Revoked: "Revocata" };

function addNote(notes, line) {
  return [String(notes || "").trim(), line].filter(Boolean).join("\n");
}

// Revoca totale di una richiesta approvata
async function revokeRequest(id) {
  const req = state.requests.find((r) => r.id === id);
  if (!req) return;
  const name = getEmployeeById(req.employeeId)?.fullName || "il dipendente";
  if (!confirm(`Revocare ${req.type.toLowerCase()} di ${name} dal ${formatDate(req.startDate)} al ${formatDate(req.endDate)} (${fmtDays(req.workingDays)} gg)?\n\nLa richiesta resta nello storico come "Revocata" e i giorni tornano disponibili.`)) return;
  const { error } = await supabaseClient.from("leave_requests").update({
    status: "Revoked",
    notes: addNote(req.notes, `Revocata il ${formatDate(toISODate(new Date()))}`)
  }).eq("id", id);
  if (error) {
    return alert(/status_check|violates check/i.test(error.message)
      ? "Stato 'Revocata' non ancora attivo: esegui supabase_leave_revoke.sql su Supabase."
      : `Errore: ${error.message}`);
  }
  await refreshData();
}

// Approvazione parziale (richiesta in attesa) o revoca parziale (richiesta approvata):
// si scelgono le date da mantenere approvate, dentro il periodo originale.
function openPartialDialog(id, mode) {
  const req = state.requests.find((r) => r.id === id);
  if (!req) return;
  document.getElementById("partialDialog")?.remove();
  const name = getEmployeeById(req.employeeId)?.fullName || "Dipendente";
  const approve = mode === "approve";
  const wrap = document.createElement("div");
  wrap.id = "partialDialog";
  wrap.className = "cred-overlay";
  wrap.innerHTML = `
    <form class="cred-dialog card" autocomplete="off">
      <h3>${approve ? "Approva parzialmente" : "Revoca parzialmente"}</h3>
      <p class="meta-line">${escapeHtml(name)} · ${escapeHtml(req.type)} · richiesti ${formatDate(req.startDate)} → ${formatDate(req.endDate)} (${fmtDays(req.workingDays)} gg)</p>
      <p class="metric-detail">Scegli il periodo che resta <strong>approvato</strong>. ${approve ? "I giorni esclusi non vengono concessi." : "I giorni esclusi vengono revocati e tornano disponibili."}</p>
      <label><span>Dal</span><input type="date" name="start" value="${req.startDate}" min="${req.startDate}" max="${req.endDate}" required /></label>
      <label><span>Al</span><input type="date" name="end" value="${req.endDate}" min="${req.startDate}" max="${req.endDate}" required /></label>
      <p class="info-banner" data-partial-info></p>
      <p class="status-message" data-partial-status></p>
      <div class="cred-actions">
        <button type="button" class="ghost-button" data-partial-cancel>Annulla</button>
        <button type="submit" class="primary-button">${approve ? "Approva questi giorni" : "Conferma"}</button>
      </div>
    </form>`;
  document.body.appendChild(wrap);
  const form = wrap.querySelector("form");
  const info = wrap.querySelector("[data-partial-info]");
  const statusEl = wrap.querySelector("[data-partial-status]");
  const close = () => wrap.remove();
  wrap.addEventListener("click", (e) => { if (e.target === wrap) close(); });
  wrap.querySelector("[data-partial-cancel]").addEventListener("click", close);

  const calc = () => {
    const s = form.start.value, e = form.end.value;
    const ok = s && e && s <= e && s >= req.startDate && e <= req.endDate;
    const kept = ok ? countWorkingDays(s, e) : 0;
    info.textContent = ok
      ? `Restano approvati ${fmtDays(kept)} gg su ${fmtDays(req.workingDays)} · ${approve ? "non concessi" : "revocati"} ${fmtDays(Math.max(req.workingDays - kept, 0))} gg`
      : "Intervallo non valido: deve stare dentro il periodo richiesto.";
    return { ok, s, e, kept };
  };
  form.addEventListener("input", calc);
  calc();

  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const { ok, s, e, kept } = calc();
    if (!ok || kept <= 0) return setStatus(statusEl, "Scegli un periodo con almeno un giorno lavorativo.", "error");
    if (s === req.startDate && e === req.endDate) {
      return setStatus(statusEl, approve ? "Hai selezionato tutto il periodo: usa \"Approva\"." : "Nessun giorno da revocare.", "error");
    }
    if (approve) {
      const c = requestConflicts({ ...req, startDate: s, endDate: e });
      if (c.length && !confirm(`Attenzione: nello stesso reparto è già assente ${c.map((r) => getEmployeeById(r.employeeId)?.fullName).join(", ")} in quelle date.\n\nApprovare comunque?`)) return;
    }
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    const today = formatDate(toISODate(new Date()));
    const line = approve
      ? `Approvata parzialmente il ${today}: richiesti ${formatDate(req.startDate)} → ${formatDate(req.endDate)} (${fmtDays(req.workingDays)} gg), approvati ${formatDate(s)} → ${formatDate(e)} (${fmtDays(kept)} gg)`
      : `Revocata parzialmente il ${today}: approvati prima ${formatDate(req.startDate)} → ${formatDate(req.endDate)} (${fmtDays(req.workingDays)} gg), ora ${formatDate(s)} → ${formatDate(e)} (${fmtDays(kept)} gg)`;
    const { error } = await supabaseClient.from("leave_requests").update({
      status: "Approved", start_date: s, end_date: e, working_days: kept, half_day: false,
      notes: addNote(req.notes, line)
    }).eq("id", id);
    btn.disabled = false;
    if (error) return setStatus(statusEl, `Errore: ${error.message}`, "error");
    close();
    await refreshData();
  });
}

async function updateRequestStatus(id, status) {
  const req = state.requests.find((r) => r.id === id);
  if (status === "Approved" && req) {
    const c = requestConflicts(req);
    if (c.length && !confirm(`Attenzione: nello stesso reparto è già assente ${c.map((r) => getEmployeeById(r.employeeId)?.fullName).join(", ")} in quelle date.\n\nApprovare comunque?`)) return;
  }
  const { error } = await supabaseClient
    .from("leave_requests")
    .update({ status })
    .eq("id", id);
  if (error) {
    alert(`Errore: ${error.message}`);
    return;
  }
  await refreshData();
}

// =====================================================================
// REQUEST SUBMIT
// =====================================================================

async function submitRequest() {
  if (!state.profile) return;

  const employeeId = refs.employeeSelect.value || viewerId();
  const startDate  = refs.startDate.value;
  const endDate    = refs.endDate.value;
  const halfDay = Boolean(refs.halfDay?.checked) && startDate === endDate;
  const workingDays = countWorkingDays(startDate, endDate) * (halfDay ? 0.5 : 1);

  if (refs.halfDay?.checked && startDate !== endDate) {
    setStatus(refs.requestStatus, "La mezza giornata vale per un solo giorno: usa la stessa data di inizio e fine.", "error");
    return;
  }

  if (!employeeId || !startDate || !endDate || workingDays <= 0) {
    setStatus(refs.requestStatus,
      "Inserisci un intervallo valido con almeno un giorno lavorativo.", "error");
    return;
  }

  const overlap = state.requests.find((r) =>
    r.employeeId === employeeId &&
    (r.status === "Pending" || r.status === "Approved") &&
    r.startDate <= endDate && r.endDate >= startDate &&
    !(halfDay && r.halfDay)); // due mezze giornate nello stesso giorno sono ammesse
  if (overlap) {
    setStatus(refs.requestStatus,
      `Esiste già una richiesta (${overlap.type}, ${overlap.status === "Pending" ? "in attesa" : "approvata"}) dal ${formatDate(overlap.startDate)} al ${formatDate(overlap.endDate)} che si sovrappone a queste date.`, "error");
    return;
  }

  setStatus(refs.requestStatus, "Invio richiesta…");

  const { error } = await supabaseClient.from("leave_requests").insert({
    employee_id: employeeId,
    type: refs.leaveType.value,
    start_date: startDate,
    end_date: endDate,
    working_days: workingDays,
    ...(halfDay ? { half_day: true } : {}),
    status: "Pending",
    notes: refs.requestNotes.value.trim()
  });

  if (error) {
    setStatus(refs.requestStatus, `Invio non riuscito: ${error.message}`, "error");
    return;
  }

  refs.requestForm.reset();
  refs.employeeSelect.value = employeeId;
  setStatus(refs.requestStatus,
    `Richiesta inviata. Giorni lavorativi: ${workingDays}.`, "success");
  updateWorkingDaysPreview();
  await refreshData();
}

function updateWorkingDaysPreview() {
  const s = refs.startDate.value;
  const e = refs.endDate.value;
  if (!s || !e) {
    refs.workingDaysInfo.textContent = "Seleziona un intervallo per calcolare i giorni lavorativi.";
    return;
  }
  const half = Boolean(refs.halfDay?.checked);
  if (half && s !== e) {
    refs.workingDaysInfo.textContent = "La mezza giornata vale per un solo giorno: usa la stessa data di inizio e fine.";
    return;
  }
  const d = countWorkingDays(s, e) * (half ? 0.5 : 1);
  refs.workingDaysInfo.textContent = d > 0
    ? `${fmtDays(d)} ${d === 1 ? "giorno lavorativo" : "giorni lavorativi"} calcolat${d === 1 ? "o" : "i"} automaticamente.`
    : "L'intervallo non contiene giorni lavorativi validi.";
}

// Festività nazionali italiane (Pasqua/Pasquetta calcolate; San Francesco dal 2026)
const holidayCache = {};
function italianHolidays(year) {
  if (holidayCache[year]) return holidayCache[year];
  // Pasqua (algoritmo di Meeus/Jones/Butcher)
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  const easter = new Date(year, month - 1, day, 12);
  const easterMonday = new Date(easter); easterMonday.setDate(easter.getDate() + 1);
  const map = {
    [`${year}-01-01`]: "Capodanno",
    [`${year}-01-06`]: "Epifania",
    [toISODate(easter)]: "Pasqua",
    [toISODate(easterMonday)]: "Lunedì dell'Angelo",
    [`${year}-04-25`]: "Festa della Liberazione",
    [`${year}-05-01`]: "Festa del Lavoro",
    [`${year}-06-02`]: "Festa della Repubblica",
    [`${year}-08-15`]: "Ferragosto",
    [`${year}-11-01`]: "Ognissanti",
    [`${year}-12-08`]: "Immacolata",
    [`${year}-12-25`]: "Natale",
    [`${year}-12-26`]: "Santo Stefano"
  };
  if (year >= 2026) map[`${year}-10-04`] = "San Francesco d'Assisi";
  return (holidayCache[year] = map);
}

function holidayName(iso) {
  return italianHolidays(Number(iso.slice(0, 4)))[iso] || "";
}

function isWorkingDay(iso) {
  const dow = new Date(`${iso}T12:00:00`).getDay();
  return dow !== 0 && dow !== 6 && !holidayName(iso);
}

function countWorkingDays(startDate, endDate) {
  if (!startDate || !endDate || endDate < startDate) return 0;
  const cursor = new Date(`${startDate}T12:00:00`);
  const end    = new Date(`${endDate}T12:00:00`);
  let count = 0;
  while (cursor <= end) {
    if (isWorkingDay(toISODate(cursor))) count += 1;
    cursor.setDate(cursor.getDate() + 1);
  }
  return count;
}

function renderQuotaChip() {
  if (!refs.quotaChip || !state.profile) return;
  const viewer = viewerProfile();
  const approvedDays = state.requests
    .filter((r) => r.employeeId === viewer.id && r.status === "Approved")
    .filter((r) => r.startDate.startsWith(String(new Date().getFullYear())))
    .reduce((s, r) => s + r.workingDays, 0);
  const remaining = Math.max(0, viewer.annualQuota - approvedDays);
  refs.quotaChip.textContent = `Quota residua: ${remaining}/${viewer.annualQuota} gg`;
}

// =====================================================================
// HISTORY
// =====================================================================

function renderHistory() {
  const statusFilter   = refs.filterStatus.value;
  const employeeFilter = refs.filterEmployee?.value || "all";
  const startFilter    = refs.historyStart.value;
  const endFilter      = refs.historyEnd.value;

  const isEmployee = uiRole() !== "admin";

  state.historyRows = state.requests
    .filter((r) => isEmployee ? r.employeeId === viewerId() : true)
    .filter((r) => statusFilter === "all" ? true : r.status === statusFilter)
    .filter((r) => employeeFilter === "all" ? true : r.employeeId === employeeFilter)
    .filter((r) => !startFilter ? true : r.startDate >= startFilter)
    .filter((r) => !endFilter   ? true : r.endDate   <= endFilter)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  refs.historyTableBody.innerHTML = state.historyRows.length
    ? state.historyRows.map((r) => {
        const emp = getEmployeeById(r.employeeId);
        return `
          <tr>
            <td class="h-emp">${escapeHtml(emp?.fullName || "-")}</td>
            <td class="h-type">${escapeHtml(r.type)}</td>
            <td class="h-period">${formatDate(r.startDate)} → ${formatDate(r.endDate)}</td>
            <td class="h-days" data-label="Giorni">${r.workingDays}</td>
            <td class="h-status"><span class="badge ${r.status}">${STATUS_LABEL[r.status] || r.status}</span>${r.notes && /parzialmente|Revocata/.test(r.notes) ? ` <span class="muted" title="${escapeHtml(r.notes)}">ⓘ</span>` : ""}</td>
            <td class="h-created" data-label="Creata">${formatDate(r.createdAt)}</td>
            <td class="admin-only h-actions">${!isEmployee && r.status === "Approved" ? `
              <div class="user-actions">
                ${r.halfDay || r.workingDays <= 1 ? "" : `<button type="button" class="action-button neutral" data-hist-action="partial" data-id="${r.id}">Revoca parziale</button>`}
                <button type="button" class="action-button reject" data-hist-action="revoke" data-id="${r.id}">Revoca</button>
              </div>` : !isEmployee && r.status === "Pending" ? `
              <div class="user-actions">
                <button type="button" class="action-button approve" data-hist-action="approve" data-id="${r.id}">Approva</button>
                ${r.halfDay ? "" : `<button type="button" class="action-button neutral" data-hist-action="approve-partial" data-id="${r.id}">Parziale</button>`}
                <button type="button" class="action-button reject" data-hist-action="reject" data-id="${r.id}">Rifiuta</button>
              </div>` : ""}</td>
          </tr>`;
      }).join("")
    : `<tr><td colspan="7" class="empty-state">Nessun risultato.</td></tr>`;

  refs.historyTableBody.querySelectorAll("[data-hist-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.id;
      const a = btn.dataset.histAction;
      if (a === "revoke") return revokeRequest(id);
      if (a === "partial") return openPartialDialog(id, "revoke");
      if (a === "approve-partial") return openPartialDialog(id, "approve");
      if (a === "approve") return updateRequestStatus(id, "Approved");
      if (a === "reject") return updateRequestStatus(id, "Rejected");
    });
  });
}

// =====================================================================
// CALENDARIO TEAM
// =====================================================================

const LEAVE_CLASS = { Ferie: "cal-ferie", Permesso: "cal-permesso", Malattia: "cal-malattia" };

function shiftCalendar(delta) {
  const [y, m] = (state.calYm || currentYm()).split("-").map(Number);
  const d = new Date(y, m - 1 + delta, 1, 12);
  state.calYm = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  renderCalendar();
}

// File .ics con le assenze approvate (da quest'anno in poi): si importa in Outlook
function exportIcs() {
  const dept = document.getElementById("calDept")?.value || "";
  const from = `${new Date().getFullYear()}-01-01`;
  const reqs = state.requests.filter((r) => r.status === "Approved" && r.endDate >= from &&
    (!dept || (getPay(r.employeeId).department || "Senza reparto") === dept));
  const d = (iso) => iso.replace(/-/g, "");
  const next = (iso) => { const x = new Date(`${iso}T12:00:00`); x.setDate(x.getDate() + 1); return toISODate(x); };
  const esc = (t) => String(t).replace(/[\\;,]/g, (m) => "\\" + m).replace(/\n/g, "\\n");
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const events = reqs.map((r) => {
    const name = getEmployeeById(r.employeeId)?.fullName || "Dipendente";
    return ["BEGIN:VEVENT", `UID:${r.id}@hrmarathon`, `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${d(r.startDate)}`, `DTEND;VALUE=DATE:${d(next(r.endDate))}`,
      `SUMMARY:${esc(`${name} – ${r.type}${r.halfDay ? " (mezza giornata)" : ""}`)}`,
      "TRANSP:TRANSPARENT", "END:VEVENT"].join("\r\n");
  });
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Marathonbet//Leave Control//IT",
    "CALSCALE:GREGORIAN", "X-WR-CALNAME:Assenze team Marathonbet", ...events, "END:VCALENDAR"].join("\r\n");
  downloadBlob(new Blob([ics], { type: "text/calendar;charset=utf-8" }), `assenze-team${dept ? "-" + dept.replace(/\W+/g, "") : ""}.ics`);
}

function renderCalendar() {
  const grid = document.getElementById("calGrid");
  if (!grid || state.profile?.role !== "admin") return;
  const ym = state.calYm || currentYm();
  const { start, end } = monthBounds(ym);
  document.getElementById("calTitle").textContent = monthName(ym);

  const days = [];
  for (const c = new Date(`${start}T12:00:00`); toISODate(c) <= end; c.setDate(c.getDate() + 1)) {
    const iso = toISODate(c);
    days.push({ iso, n: c.getDate(), dow: c.getDay(), hol: holidayName(iso), work: isWorkingDay(iso) });
  }

  // Filtro reparto
  const deptSel = document.getElementById("calDept");
  const deptOf = (id) => getPay(id).department || "Senza reparto";
  const depts = [...new Set(state.employees.map((e) => deptOf(e.id)))].sort((a, b) => a.localeCompare(b, "it"));
  const cur = deptSel.value;
  deptSel.innerHTML = `<option value="">Tutti i reparti</option>` +
    depts.map((d) => `<option value="${escapeHtml(d)}" ${d === cur ? "selected" : ""}>${escapeHtml(d)}</option>`).join("");

  const emps = state.employees
    .filter((e) => !cur || deptOf(e.id) === cur)
    .sort((a, b) => deptOf(a.id).localeCompare(deptOf(b.id), "it") || a.fullName.localeCompare(b.fullName, "it"));

  const reqs = state.requests.filter((r) =>
    (r.status === "Approved" || r.status === "Pending") && r.startDate <= end && r.endDate >= start);
  const absenceOn = (empId, iso) => reqs.find((r) => r.employeeId === empId && r.startDate <= iso && r.endDate >= iso);

  // Sovrapposizioni: 2+ persone dello stesso reparto assenti nello stesso giorno lavorativo
  const clashes = [];
  const clashDays = new Set();
  days.filter((d) => d.work).forEach((d) => {
    const byDept = {};
    state.employees.forEach((e) => {
      if (absenceOn(e.id, d.iso)) (byDept[deptOf(e.id)] ||= []).push(e.fullName);
    });
    Object.entries(byDept).forEach(([dept, names]) => {
      if (names.length > 1) { clashes.push({ iso: d.iso, dept, names }); clashDays.add(d.iso); }
    });
  });

  const head = `<tr><th class="cal-name">Dipendente</th>${days.map((d) =>
    `<th class="${d.work ? "" : "cal-off"} ${clashDays.has(d.iso) ? "cal-clash" : ""}" title="${escapeHtml(d.hol || "")}">
       <span class="cal-dow">${"DLMMGVS"[d.dow]}</span>${d.n}</th>`).join("")}</tr>`;

  let lastDept = null;
  const body = emps.map((e) => {
    const dept = deptOf(e.id);
    const sep = dept !== lastDept ? `<tr class="cal-dept"><td colspan="${days.length + 1}">${escapeHtml(dept)}</td></tr>` : "";
    lastDept = dept;
    const cells = days.map((d) => {
      const r = absenceOn(e.id, d.iso);
      if (!r || !d.work) return `<td class="${d.work ? "" : "cal-off"}"></td>`;
      const pend = r.status === "Pending";
      return `<td class="${LEAVE_CLASS[r.type] || ""} ${pend ? "cal-pending" : ""} ${r.halfDay ? "cal-half" : ""}"
                  title="${escapeHtml(`${e.fullName} · ${r.type}${r.halfDay ? " (mezza giornata)" : ""}${pend ? " (in attesa)" : ""} · ${formatDate(r.startDate)} – ${formatDate(r.endDate)}`)}"></td>`;
    }).join("");
    return `${sep}<tr><td class="cal-name">${escapeHtml(e.fullName)}</td>${cells}</tr>`;
  }).join("");

  grid.innerHTML = `<table class="cal-table"><thead>${head}</thead><tbody>${body ||
    `<tr><td colspan="${days.length + 1}" class="empty-state">Nessun dipendente.</td></tr>`}</tbody></table>`;

  const hols = days.filter((d) => d.hol);
  document.getElementById("calHolidays").textContent = hols.length
    ? `Festività: ${hols.map((d) => `${d.n} ${d.hol}`).join(", ")}`
    : "";

  document.getElementById("calClashes").innerHTML = clashes.length
    ? `<strong>Sovrapposizioni nello stesso reparto</strong><ul>${clashes.map((c) =>
        `<li>${formatDate(c.iso)} · ${escapeHtml(c.dept)}: ${c.names.map(escapeHtml).join(", ")}</li>`).join("")}</ul>`
    : `<span class="muted">Nessuna sovrapposizione nello stesso reparto questo mese.</span>`;
}

// =====================================================================
// RIMBORSI SPESE
// Totale da rimborsare = spese richieste − voci "Rimborso" inserite in fattura
// =====================================================================

async function loadClaims(employeeId) {
  const [{ data, error }, adj] = await Promise.all([
    supabaseClient.from("expense_claims")
      .select("id, employee_id, purchase_date, description, amount, created_at")
      .eq("employee_id", employeeId).order("purchase_date", { ascending: false }),
    supabaseClient.from("expense_adjustments").select("offset_amount").eq("employee_id", employeeId).maybeSingle()
  ]);
  state.claims[employeeId] = error ? null : data; // null = tabella non ancora creata
  state.expenseAdj[employeeId] = adj.error ? 0 : Number(adj.data?.offset_amount) || 0;
}

function expenseBalance(employeeId, items) {
  const claims = state.claims[employeeId] || [];
  const paid = (items || []).filter((i) => i.kind === "Rimborso" && (!i.employee_id || i.employee_id === employeeId));
  const requested = claims.reduce((s, c) => s + Number(c.amount || 0), 0);
  const reimbursed = paid.reduce((s, i) => s + Number(i.amount || 0), 0);
  const adjust = state.expenseAdj[employeeId] || 0; // rettifica manuale dell'admin
  // Spese e rettifica fanno salire il totale; ogni voce "Rimborso" in fattura lo fa scendere.
  // Non scende mai sotto zero.
  const raw = Math.round((adjust + requested - reimbursed) * 100) / 100;
  return { claims, paid, requested, reimbursed, adjust, raw, due: Math.max(0, raw) };
}

function expensesCardMarkup(employeeId, items, isAdmin) {
  if (state.claims[employeeId] === null) {
    return `<article class="card"><div class="card-head"><h3>Rimborsi spese</h3></div>
      <p class="empty-state">Funzione non ancora attiva: l'HR deve completare la configurazione.</p></article>`;
  }
  const b = expenseBalance(employeeId, items);
  const claimRows = b.claims.length ? b.claims.map((c) => `
      <tr>
        <td>${formatDate(c.purchase_date)}</td>
        <td>${escapeHtml(c.description)}</td>
        <td class="num">${fmtEur(c.amount)}</td>
        <td class="num"><button type="button" class="link-button" data-exp-del="${c.id}" data-exp-emp="${employeeId}">${isAdmin ? "Elimina" : "Annulla"}</button></td>
      </tr>`).join("") : `<tr><td colspan="4" class="empty-state">Nessuna spesa inserita.</td></tr>`;
  const paidRows = b.paid.length ? b.paid.slice().sort((x, y) => y.month.localeCompare(x.month)).map((i) => `
      <tr><td>${monthName(i.month.slice(0, 7))}</td><td>${escapeHtml(i.description || "Rimborso")}</td><td class="num">${fmtEur(i.amount)}</td><td></td></tr>`).join("")
    : `<tr><td colspan="4" class="empty-state">Nessun rimborso ancora inserito in fattura.</td></tr>`;

  return `
    <article class="card expenses-card">
      <div class="card-head">
        <h3>Rimborsi spese</h3>
        ${isAdmin && b.due > 0 && state.activeView === "employees"
          ? `<button type="button" class="primary-button" data-exp-invoice="${employeeId}">Metti ${fmtEur(b.due)} nella fattura del mese</button>` : ""}
      </div>
      <div class="inv-kpis">
        <div class="metric-card"><span class="metric-label">Totale da rimborsare</span>
          <strong class="metric-value">${fmtEur(b.due)}</strong>
          <span class="metric-detail">${b.adjust ? "importo impostato a mano − rimborsi successivi" : "spese richieste − già rimborsate"}</span>
          ${isAdmin ? `<button type="button" class="link-button" data-exp-edit="${employeeId}">Modifica totale</button>`
            : `<span class="metric-detail">Calcolato dalle spese inserite: per cambiarlo aggiungi o annulla una spesa.</span>`}</div>
        <div class="metric-card"><span class="metric-label">Spese richieste</span><strong class="metric-value">${fmtEur(b.requested)}</strong>
          <span class="metric-detail">${b.claims.length} ${b.claims.length === 1 ? "voce" : "voci"}</span></div>
        <div class="metric-card"><span class="metric-label">Già rimborsate in fattura</span><strong class="metric-value">${fmtEur(b.reimbursed)}</strong>
          <span class="metric-detail">voci "Rimborso"</span></div>
      </div>

      <h4 class="exp-sub">Richiesta rimborsi</h4>
      <form class="pay-item-form" data-exp-form="${employeeId}" autocomplete="off">
        <label><span>Data acquisto</span><input type="date" name="date" value="${toISODate(new Date())}" required /></label>
        <label class="grow"><span>Cosa hai comprato</span><input type="text" name="desc" placeholder="es. Biglietto treno Roma–Milano" required /></label>
        <label><span>Importo (€)</span><input type="number" name="amount" min="0.01" step="0.01" required /></label>
        <button type="submit" class="primary-button">Aggiungi spesa</button>
      </form>
      <p class="status-message" data-exp-status="${employeeId}"></p>
      <div class="table-wrap"><table class="cost-table">
        <thead><tr><th>Data</th><th>Descrizione</th><th class="num">Importo</th><th></th></tr></thead>
        <tbody>${claimRows}</tbody></table></div>

      <h4 class="exp-sub">Rimborsi già inseriti in fattura</h4>
      <div class="table-wrap"><table class="cost-table">
        <thead><tr><th>Mese</th><th>Descrizione</th><th class="num">Importo</th><th></th></tr></thead>
        <tbody>${paidRows}</tbody></table></div>
    </article>`;
}

// Admin: imposta a mano il totale da rimborsare. Si salva come rettifica, così le
// voci "Rimborso" aggiunte dopo in fattura continuano a farlo scendere.
async function editExpenseTotal(employeeId) {
  if (state.profile?.role !== "admin" || state.activeView !== "employees") return; // solo HR, dalla scheda in Dipendenti
  const items = state.activeView === "employees" ? state.payItemsAll : (state.myItems || []);
  const b = expenseBalance(employeeId, items);
  const ans = prompt("Nuovo totale da rimborsare (€):\n\nI rimborsi che inserirai in fattura da ora in poi lo faranno scendere.", b.due.toFixed(2));
  if (ans === null) return;
  const txt = String(ans).trim().replace(/[€\s]/g, "");
  const value = Number(txt.includes(",") ? txt.replace(/\./g, "").replace(",", ".") : txt); // accetta 1.200,50 e 1200.50
  if (!Number.isFinite(value) || value < 0) return alert("Importo non valido.");
  // offset tale che adjust + richieste − rimborsi = valore scelto
  const offset = Math.round((value - (b.requested - b.reimbursed)) * 100) / 100;
  const { error } = await supabaseClient.from("expense_adjustments").upsert({
    employee_id: employeeId, offset_amount: offset, updated_at: new Date().toISOString(), updated_by: state.profile?.id || null
  });
  if (error) return alert(`Totale non salvato: ${error.message}`);
  await reloadAfterClaims(employeeId);
}

async function reloadAfterClaims(employeeId) {
  await loadClaims(employeeId);
  if (state.activeView === "employees") renderEmployeeSheet(); else renderMyCard();
}

async function addClaim(form) {
  const employeeId = form.dataset.expForm;
  const status = document.querySelector(`[data-exp-status="${employeeId}"]`);
  const amount = Math.round(Number(form.amount.value) * 100) / 100;
  const description = form.desc.value.trim();
  if (!description || !(amount > 0)) return setStatus(status, "Scrivi cosa hai comprato e l'importo.", "error");
  const { error } = await supabaseClient.from("expense_claims").insert({
    employee_id: employeeId, purchase_date: form.date.value || toISODate(new Date()), description, amount
  });
  if (error) return setStatus(status, `Spesa non salvata: ${error.message}`, "error");
  await reloadAfterClaims(employeeId);
}

async function deleteClaim(btn) {
  if (!confirm("Annullare questa richiesta di rimborso? Il totale da rimborsare si aggiorna di conseguenza.")) return;
  const { error } = await supabaseClient.from("expense_claims").delete().eq("id", btn.dataset.expDel);
  if (error) return alert(`Spesa non eliminata: ${error.message}`);
  await reloadAfterClaims(btn.dataset.expEmp);
}

// Admin: inserisce il totale da rimborsare come voce "Rimborso" nel mese della simulazione
async function claimsToInvoice(employeeId) {
  const due = expenseBalance(employeeId, state.payItemsAll).due;
  if (!(due > 0)) return;
  if (getValidation(state.payMonth)) return setStatus(refs.payStatus, "Mese validato: annulla la validazione per aggiungere il rimborso.", "error");
  if (!confirm(`Aggiungere ${fmtEur(due)} come voce "Rimborso" nella fattura di ${monthName(state.payMonth).toLowerCase()}?`)) return;
  const { error } = await supabaseClient.from("payslip_items").insert({
    employee_id: employeeId, month: monthBounds(state.payMonth).start, kind: "Rimborso",
    description: "Rimborso spese", days: null, amount: due
  });
  if (error) return setStatus(refs.payStatus, payTableError(error), "error");
  setStatus(refs.payStatus, `Rimborso di ${fmtEur(due)} aggiunto alla fattura di ${monthName(state.payMonth).toLowerCase()}.`, "success");
  await loadPayItems();
}

document.addEventListener("submit", (e) => {
  const f = e.target.closest("[data-exp-form]");
  if (!f) return;
  e.preventDefault();
  addClaim(f);
});
document.addEventListener("click", (e) => {
  const del = e.target.closest("[data-exp-del]");
  if (del) return deleteClaim(del);
  const edit = e.target.closest("[data-exp-edit]");
  if (edit) return editExpenseTotal(edit.dataset.expEdit);
  const inv = e.target.closest("[data-exp-invoice]");
  if (inv) claimsToInvoice(inv.dataset.expInvoice);
});

// =====================================================================
// COSTI: fatturato validato + stima dei mesi non validati
// =====================================================================

async function loadBillingYear(year) {
  const [v, i] = await Promise.all([
    supabaseClient.from("payslip_validations").select("employee_id, month, amount, sent_at, daily_rate, worked_days")
      .gte("month", `${year}-01-01`).lte("month", `${year}-12-01`),
    supabaseClient.from("payslip_items").select("employee_id, month, kind, description, days, amount, ref_month")
      .gte("month", `${year}-01-01`).lte("month", `${year}-12-01`)
  ]);
  state.billing[year] = { validations: v.error ? [] : v.data, items: i.error ? [] : i.data };
}

function costMatrix(year) {
  const b = state.billing[year] || { validations: [], items: [] };
  const months = Array.from({ length: 12 }, (_, i) => `${year}-${String(i + 1).padStart(2, "0")}`);
  const cells = []; // {emp, dept, ym, amount, validated}
  state.employees.forEach((e) => {
    const pay = getPay(e.id);
    const dept = pay.department || "Senza reparto";
    months.forEach((ym) => {
      const v = b.validations.find((x) => x.employee_id === e.id && x.month.slice(0, 7) === ym);
      let amount;
      if (v) amount = Number(v.amount) || 0;
      else {
        const saved = state.payItemsAll;
        state.payItemsAll = b.items.filter((i) => i.employee_id === e.id);
        amount = computePayslip(e, pay, ym).total;
        state.payItemsAll = saved;
      }
      cells.push({ emp: e, dept, ym, amount, validated: Boolean(v) });
    });
  });
  return { months, cells };
}

async function renderCosts(reload) {
  const box = document.getElementById("costTable");
  if (!box || state.profile?.role !== "admin") return;
  const sel = document.getElementById("costYear");
  const thisYear = new Date().getFullYear();
  if (!sel.options.length) {
    sel.innerHTML = [thisYear - 1, thisYear, thisYear + 1].map((y) => `<option value="${y}" ${y === thisYear ? "selected" : ""}>${y}</option>`).join("");
  }
  const year = Number(sel.value) || thisYear;
  if (reload || !state.billing[year]) { box.innerHTML = `<p class="muted">Caricamento…</p>`; await loadBillingYear(year); }

  const { months, cells } = costMatrix(year);
  const byDept = {};
  cells.forEach((c) => { ((byDept[c.dept] ||= {})[c.ym] ||= 0); byDept[c.dept][c.ym] += c.amount; });
  const depts = Object.keys(byDept).sort((a, b) => a.localeCompare(b, "it"));
  const colTotal = (ym) => cells.filter((c) => c.ym === ym).reduce((s, c) => s + c.amount, 0);
  const allValidated = (ym) => cells.filter((c) => c.ym === ym).every((c) => c.validated);
  const sum = (arr) => arr.reduce((s, c) => s + c.amount, 0);
  const validatedTot = sum(cells.filter((c) => c.validated));
  const estTot = sum(cells.filter((c) => !c.validated));
  const short = (ym) => new Intl.DateTimeFormat("it-IT", { month: "short" }).format(new Date(`${ym}-01T12:00:00`));
  const k = (v) => v ? fmtEur(Math.round(v)).replace(/,00/, "") : "–";

  document.getElementById("costMetrics").innerHTML = [
    ["Totale anno", fmtEur(validatedTot + estTot), "validato + stimato"],
    ["Già validato", fmtEur(validatedTot), `${cells.filter((c) => c.validated).length} fatture`],
    ["Stimato", fmtEur(estTot), "mesi non ancora validati"],
    ["Media mensile", fmtEur((validatedTot + estTot) / 12), "sull'anno intero"]
  ].map(([l, v, d]) => `<article class="metric-card"><span class="metric-label">${l}</span><strong class="metric-value">${v}</strong><span class="metric-detail">${d}</span></article>`).join("");

  const empRows = state.employees.slice().sort((a, b) => a.fullName.localeCompare(b.fullName, "it")).map((e) => {
    const mine = cells.filter((c) => c.emp.id === e.id);
    return `<tr><td>${escapeHtml(e.fullName)}<span class="dir-sub">${escapeHtml(mine[0]?.dept || "")}</span></td>
      <td class="num">${fmtEur(sum(mine.filter((c) => c.validated)))}</td><td class="num">${fmtEur(sum(mine.filter((c) => !c.validated)))}</td>
      <td class="num"><strong>${fmtEur(sum(mine))}</strong></td></tr>`;
  }).join("");

  box.innerHTML = `
    <div class="cal-scroll"><table class="cost-table">
      <thead><tr><th>Reparto</th>${months.map((ym) => `<th class="num ${allValidated(ym) ? "" : "is-est"}">${short(ym)}</th>`).join("")}<th class="num">Totale</th></tr></thead>
      <tbody>${depts.map((d) => `<tr><td>${escapeHtml(d)}</td>${months.map((ym) => `<td class="num">${k(byDept[d][ym])}</td>`).join("")}
        <td class="num"><strong>${k(months.reduce((s, ym) => s + (byDept[d][ym] || 0), 0))}</strong></td></tr>`).join("")}</tbody>
      <tfoot><tr><td>Totale</td>${months.map((ym) => `<td class="num ${allValidated(ym) ? "" : "is-est"}">${k(colTotal(ym))}</td>`).join("")}
        <td class="num">${k(validatedTot + estTot)}</td></tr></tfoot>
    </table></div>
    <p class="muted cost-note">In corsivo i mesi con almeno una fattura non ancora validata: l'importo è stimato con giorni lavorativi, festività, ferie approvate e compenso in vigore nel mese.</p>
    <h3 class="cost-sub">Per dipendente</h3>
    <div class="cal-scroll"><table class="cost-table">
      <thead><tr><th>Dipendente</th><th class="num">Validato</th><th class="num">Stimato</th><th class="num">Totale ${year}</th></tr></thead>
      <tbody>${empRows}</tbody></table></div>`;
}

// =====================================================================
// TEAM
// =====================================================================

function renderTeam() {
  // Stesso calcolo della scheda dipendente: solo Ferie approvate, quota
  // pro-rata dall'inizio contratto, al netto degli azzeramenti. Anno = fine periodo.
  const year = Number((state.periodEnd || toISODate(new Date())).slice(0, 4));

  const rows = state.employees.map((employee) => {
    const lb = computeLeaveBalance(employee, getPay(employee.id), year);
    const used = fmtDays(lb.used);
    const quota = fmtDays(lb.total);
    const ratio = lb.total > 0 ? Math.min(100, Math.round((lb.used / lb.total) * 100)) : 0;
    const remaining = fmtDays(lb.remaining);
    return { employee, used, remaining, ratio, quota };
  });

  refs.teamSummary.innerHTML = rows.length
    ? rows.slice(0, 5).map(teamRowMarkup).join("")
    : emptyStateMarkup("Nessun dipendente attivo.");

  refs.teamTable.innerHTML = rows.length
    ? rows.map(teamRowMarkup).join("")
    : emptyStateMarkup("Nessun dipendente attivo.");
}

function teamRowMarkup({ employee, used, remaining, ratio, quota }) {
  return `
    <article class="team-row">
      <div class="team-row-head">
        <div>
          <h4>${escapeHtml(employee.fullName)}</h4>
          <p class="meta-line">${escapeHtml(employee.email)}</p>
        </div>
        <strong>${used}/${quota} gg</strong>
      </div>
      <div class="progress-track">
        <div class="progress-bar" style="width:${ratio}%"></div>
      </div>
      <div class="team-stats">
        <span>Usati: ${used} gg</span>
        <span>Residui: ${remaining} gg</span>
        <span>${ratio}% quota</span>
      </div>
    </article>`;
}

// =====================================================================
// USERS (admin)
// =====================================================================

function renderUsers() {
  if (!refs.usersTableBody) return;

  if (!state.allUsers.length) {
    refs.usersTableBody.innerHTML =
      `<tr><td colspan="6" class="empty-state">Nessun utente.</td></tr>`;
    return;
  }

  // pending prima, poi alfabetico
  const sorted = [...state.allUsers].sort((a, b) => {
    if (a.status === "pending" && b.status !== "pending") return -1;
    if (b.status === "pending" && a.status !== "pending") return 1;
    return a.fullName.localeCompare(b.fullName);
  });

  refs.usersTableBody.innerHTML = sorted.map((u) => {
    const isSelf = u.id === state.profile.id;
    return `
      <tr data-user-id="${u.id}">
        <td>${escapeHtml(u.fullName)}${isSelf ? ' <span class="muted">(tu)</span>' : ""}</td>
        <td>${escapeHtml(u.email)}</td>
        <td>
          <select class="inline-select" data-field="role" ${isSelf ? "disabled" : ""}>
            <option value="employee" ${u.role === "employee" ? "selected" : ""}>Employee</option>
            <option value="admin"    ${u.role === "admin"    ? "selected" : ""}>Admin</option>
          </select>
        </td>
        <td>
          <input type="number" min="0" max="365" class="inline-input"
                 data-field="annual_quota" value="${u.annualQuota}" />
        </td>
        <td><span class="badge ${u.status}">${u.status}</span></td>
        <td>
          <div class="user-actions">
            ${u.status === "pending" ? `
              <button class="action-button approve" data-user-action="activate">Approva</button>
              <button class="action-button reject"  data-user-action="disable">Rifiuta</button>
            ` : u.status === "active" ? `
              <button class="action-button neutral" data-user-action="save">Salva</button>
              ${isSelf ? "" : `<button class="action-button reject" data-user-action="disable">Disattiva</button>`}
            ` : `
              <button class="action-button approve" data-user-action="activate">Riattiva</button>
            `}
            <button class="action-button neutral" data-user-action="credentials" title="Modifica email e password di accesso">Credenziali</button>
            ${isSelf ? "" : `<button class="action-button reject" data-user-action="delete" title="Elimina definitivamente">Elimina</button>`}
          </div>
        </td>
      </tr>`;
  }).join("");

  refs.usersTableBody.querySelectorAll("[data-user-action]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const row = btn.closest("tr");
      const userId = row.dataset.userId;
      const action = btn.dataset.userAction;
      await handleUserAction(userId, action, row);
    });
  });
}

async function deleteUser(userId, name) {
  const ok = confirm(
    `ELIMINARE DEFINITIVAMENTE ${name}?\n\n` +
    "Verranno cancellati anche: richieste ferie, scheda dipendente e voci busta paga.\n" +
    "L'operazione non si può annullare. Se vuoi solo bloccare l'accesso usa \"Disattiva\"."
  );
  if (!ok) return;

  const { error } = await supabaseClient.functions.invoke("admin-delete-user", { body: { user_id: userId } });
  if (error) {
    let message = error.message;
    try {
      const details = await error.context?.json?.();
      if (details?.error) message = details.error;
    } catch (_) { /* risposta non JSON */ }
    if (/Failed to send|not found|404/i.test(message)) {
      message = "Funzione 'admin-delete-user' non raggiungibile: verifica che sia pubblicata su Supabase.";
    }
    alert(`Errore: ${message}`);
    return;
  }
  await refreshData();
}

// Modifica email / password di un utente esistente (Edge Function "admin-update-user")
function openCredentialsDialog(user) {
  if (!user) return;
  document.getElementById("credDialog")?.remove();
  const isSelf = user.id === state.profile.id;
  const wrap = document.createElement("div");
  wrap.id = "credDialog";
  wrap.className = "cred-overlay";
  wrap.innerHTML = `
    <form class="cred-dialog card" autocomplete="off">
      <h3>Credenziali di accesso</h3>
      <p class="meta-line">${escapeHtml(user.fullName)}</p>
      <label><span>Email</span>
        <input type="email" name="email" value="${escapeHtml(user.email)}" required /></label>
      <label><span>Nuova password</span>
        <input type="password" name="password" minlength="8" autocomplete="new-password" placeholder="Lascia vuoto per non cambiarla" /></label>
      <label><span>Ripeti password</span>
        <input type="password" name="password2" autocomplete="new-password" /></label>
      ${isSelf ? `<p class="metric-detail">Stai modificando il tuo account: se cambi email o password dovrai rientrare con i nuovi dati.</p>` : ""}
      <p class="status-message" data-cred-status></p>
      <div class="cred-actions">
        <button type="button" class="ghost-button" data-cred-cancel>Annulla</button>
        <button type="submit" class="primary-button">Salva credenziali</button>
      </div>
    </form>`;
  document.body.appendChild(wrap);
  const form = wrap.querySelector("form");
  const statusEl = wrap.querySelector("[data-cred-status]");
  const close = () => wrap.remove();
  wrap.addEventListener("click", (e) => { if (e.target === wrap) close(); });
  wrap.querySelector("[data-cred-cancel]").addEventListener("click", close);
  form.email.focus();

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = form.email.value.trim().toLowerCase();
    const password = form.password.value;
    const payload = { user_id: user.id };
    if (email && email !== String(user.email || "").toLowerCase()) payload.email = email;
    if (password) {
      if (password.length < 8) return setStatus(statusEl, "La password deve avere almeno 8 caratteri.", "error");
      if (password !== form.password2.value) return setStatus(statusEl, "Le due password non coincidono.", "error");
      payload.password = password;
    }
    if (!payload.email && !payload.password) return setStatus(statusEl, "Nessuna modifica da salvare.", "error");

    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    setStatus(statusEl, "Salvataggio in corso…");
    const { error } = await supabaseClient.functions.invoke("admin-update-user", { body: payload });
    btn.disabled = false;
    if (error) {
      let message = error.message;
      try {
        const details = await error.context?.json?.();
        if (details?.error) message = details.error;
      } catch (_) { /* risposta non JSON */ }
      if (/Failed to send|not found|404/i.test(message)) {
        message = "Funzione 'admin-update-user' non raggiungibile: verifica che sia pubblicata su Supabase.";
      }
      return setStatus(statusEl, message, "error");
    }
    const what = [payload.email ? `email ${payload.email}` : null, payload.password ? "password" : null].filter(Boolean).join(" e ");
    close();
    alert(`Credenziali di ${user.fullName} aggiornate (${what}).`);
    await refreshData();
  });
}

async function handleUserAction(userId, action, row) {
  const user = state.allUsers.find((u) => u.id === userId);
  const name = user ? `${user.fullName} (${user.email})` : "questo utente";

  if (action === "delete") return deleteUser(userId, name);
  if (action === "credentials") return openCredentialsDialog(user);

  if (action === "disable" && user?.status === "active" &&
      !confirm(`Disattivare ${name}?\n\nNon potrà più accedere al portale. Dati e storico restano salvati e puoi riattivarlo quando vuoi.`)) {
    return;
  }

  const role  = row.querySelector('[data-field="role"]').value;
  const quota = parseInt(row.querySelector('[data-field="annual_quota"]').value, 10);
  const patch = {};

  if (action === "activate") {
    patch.status = "active";
    patch.role = role;
    if (!Number.isNaN(quota) && quota >= 0) patch.annual_quota = quota;
  } else if (action === "disable") {
    patch.status = "disabled";
  } else if (action === "save") {
    patch.role = role;
    if (!Number.isNaN(quota) && quota >= 0) patch.annual_quota = quota;
  }

  const { error } = await supabaseClient
    .from("profiles")
    .update(patch)
    .eq("id", userId);

  if (error) {
    alert(`Errore: ${error.message}`);
    return;
  }
  await refreshData();
}

// =====================================================================
// EXPORT
// =====================================================================

function exportCsv() {
  const rows = [[
    "Dipendente", "Email", "Tipo", "Data inizio", "Data fine",
    "Giorni lavorativi", "Stato", "Note", "Creata"
  ]];

  state.historyRows.forEach((r) => {
    const emp = getEmployeeById(r.employeeId);
    rows.push([
      emp?.fullName || "",
      emp?.email || "",
      r.type,
      r.startDate,
      r.endDate,
      r.workingDays,
      r.status,
      (r.notes || "").replaceAll('"', '""'),
      r.createdAt
    ]);
  });

  const csv = rows.map((row) => row.map((c) => `"${String(c ?? "")}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url  = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `marathonbet-leave-${toISODate(new Date())}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

// =====================================================================
// UTILITIES
// =====================================================================

// =====================================================================
// ADMIN: CREA UTENTE (via Edge Function "admin-create-user")
// =====================================================================

async function handleCreateUser(event) {
  event.preventDefault();
  if (!supabaseClient || state.profile?.role !== "admin") return;

  const submitButton = refs.createUserForm.querySelector('button[type="submit"]');
  const payload = {
    full_name: refs.newUserName.value.trim(),
    email: refs.newUserEmail.value.trim(),
    password: refs.newUserPassword.value,
    role: refs.newUserRole.value,
    annual_quota: Number(refs.newUserQuota.value || DEFAULT_QUOTA)
  };

  submitButton.disabled = true;
  setStatus(refs.createUserStatus, "Creazione in corso…");

  try {
    const { data, error } = await supabaseClient.functions.invoke("admin-create-user", { body: payload });

    if (error) {
      let message = error.message;
      try {
        const details = await error.context?.json?.();
        if (details?.error) message = details.error;
      } catch (_) { /* risposta non JSON */ }
      if (/Failed to send|not found|404/i.test(message)) {
        message = "Funzione 'admin-create-user' non raggiungibile: verifica che sia pubblicata su Supabase.";
      }
      setStatus(refs.createUserStatus, message, "error");
      return;
    }

    setStatus(refs.createUserStatus, `Utente ${data?.email || payload.email} creato e attivo.`, "success");
    refs.createUserForm.reset();
    refs.newUserQuota.value = DEFAULT_QUOTA;
    await refreshData();
  } catch (err) {
    setStatus(refs.createUserStatus, `Errore: ${err.message}`, "error");
  } finally {
    submitButton.disabled = false;
  }
}

// =====================================================================
// ADMIN: SCHEDE DIPENDENTE + SIMULAZIONE PAYSLIP
// =====================================================================

// Principio: daily rate × 228 giorni = salario annuo lordo.
// Si pagano solo i giorni lavorati: le ferie non sono retribuite, quindi chi
// gode tutte le ferie (es. 2026: 261 gg lavorativi − 33 ferie = 228) incassa
// esattamente il salario annuo indicato.
const ANNUAL_PAID_DAYS = 228;

// Giorni lavorativi (lun-ven) dell'anno
function workingDaysInYear(year) {
  return countWorkingDays(`${year}-01-01`, `${year}-12-31`);
}

// Il daily rate è il dato inserito; il salario annuo = daily rate × 228.
function effectiveRate(pay, _year) {
  return pay.dailyRate;
}

function annualFromRate(rate) {
  return Math.round((Number(rate) || 0) * ANNUAL_PAID_DAYS * 100) / 100;
}

function prevDay(iso) {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() - 1);
  return toISODate(d);
}
const eur = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" });
const fmtEur = (v) => eur.format(Number(v) || 0);
const fmtDays = (v) => (Math.round((Number(v) || 0) * 100) / 100).toLocaleString("it-IT");

function bindEmployeeSheetEvents() {
  if (!refs.empSelect) return;

  const now = new Date();
  state.payMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  refs.payMonth.value = state.payMonth;

  refs.empBack.addEventListener("click", openDirectory);
  refs.dirSearch.addEventListener("input", renderDirectory);
  refs.dirDept.addEventListener("change", renderDirectory);
  const openFromRow = (target) => {
    const row = target.closest("tr[data-emp]");
    if (row) openEmployee(row.dataset.emp);
  };
  wireDirectoryPrefs();
  refs.dirBody.addEventListener("click", (e) => openFromRow(e.target));
  refs.dirBody.addEventListener("keydown", (e) => {
    if (e.target.closest("[data-dir-toggle]")) return;
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openFromRow(e.target); }
  });

  refs.empSelect.addEventListener("change", async () => {
    state.selectedEmployeeId = refs.empSelect.value;
    state.payItemsAll = [];
    state.validations = [];
    setStatus(refs.empStatus, "");
    setStatus(refs.payStatus, "");
    renderEmployeeSheet();
    await loadPayItems();
  });

  refs.payMonth.addEventListener("change", async () => {
    if (!refs.payMonth.value) return;
    state.payMonth = refs.payMonth.value;
    setStatus(refs.payStatus, "");
    renderEmployeeSheet();
  });

  refs.empForm.addEventListener("submit", saveEmployeeSheet);

  // Dati fattura del mese: numero, descrizione attività, giorni lavorati
  refs.payInvoiceForm.addEventListener("submit", (e) => e.preventDefault());
  [["payInvNumber", "number"], ["payInvDesc", "description"], ["payInvDays", "days"], ["payInvTotal", "total"]].forEach(([id, key]) => {
    refs[id].addEventListener("input", () => {
      const ctx = state.lastPayslip;
      if (!ctx || ctx.validation) return;
      setPayOverride(ctx.employee.id, state.payMonth, { [key]: refs[id].value.trim() });
      renderEmployeeSheet();
    });
  });

  refs.empRate.addEventListener("input", syncSalaryField);
  refs.empSalary.addEventListener("input", syncSalaryField);
  refs.empPayType.addEventListener("change", syncSalaryField);
  wireForecast();
  wireFixPay();
  refs.empIban.addEventListener("input", syncIbanHint);
  refs.empIban.addEventListener("blur", () => { refs.empIban.value = formatIban(refs.empIban.value); });

  refs.payItemKind.addEventListener("change", syncPayItemForm);
  refs.payItemForm.addEventListener("submit", addPayItem);
  refs.payPrint.addEventListener("click", printPayslip);
  refs.payGenerate.addEventListener("click", generateInvoice);

  refs.leaveResetUsed.addEventListener("click", resetUsedLeave);
  refs.leaveUndoReset.addEventListener("click", undoLeaveReset);
  refs.leaveResetPending.addEventListener("click", resetPendingLeave);

  refs.payValidation.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-validation]");
    if (!btn) return;
    const action = btn.dataset.validation;
    if (action === "validate") validateMonth();
    else if (action === "send") sendInvoice();
    else unvalidateMonth();
  });

  refs.invBody.addEventListener("change", async (event) => {
    const input = event.target.closest("[data-days-field]");
    if (!input) return;
    const employee = getEmployeeById(state.selectedEmployeeId);
    if (!employee) return;
    input.disabled = true;
    const ym = input.dataset.daysMonth, field = input.dataset.daysField;
    let raw = input.value.trim();
    // Valore uguale a quello calcolato/validato = nessuna modifica manuale
    const d = monthDaysInfo(employee.id, getPay(employee.id), ym);
    if (raw !== "" && field === "workable" && Number(raw) === d.calcWorkable) raw = "";
    if (raw !== "" && field === "worked" && d.validated != null && Number(raw) === d.validated) raw = "";
    const err = await saveMonthDays(employee.id, ym, field, raw);
    setStatus(refs.payStatus, err ? err : `Giorni di ${monthName(input.dataset.daysMonth)} aggiornati.`, err ? "error" : "success");
    renderEmployeeSheet();
  });

  refs.invBody.addEventListener("click", async (event) => {
    if (event.target.closest("input, button")) return;
    const row = event.target.closest("[data-month]");
    if (!row) return;
    state.payMonth = row.dataset.month;
    refs.payMonth.value = state.payMonth;
    setStatus(refs.payStatus, "");
    renderEmployeeSheet();
    refs.payValidation.closest(".card").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  refs.payBody.addEventListener("click", async (event) => {
    const edit = event.target.closest("[data-edit-item]");
    if (edit) return editReimbursement(edit.dataset.editItem);
    const btn = event.target.closest("[data-delete-item]");
    if (!btn) return;
    if (getValidation(state.payMonth)) return setStatus(refs.payStatus, "Mese validato: annulla la validazione per modificarlo.", "error");
    if (!confirm("Eliminare questa voce?")) return;
    const { error } = await supabaseClient.from("payslip_items").delete().eq("id", btn.dataset.deleteItem);
    if (error) return setStatus(refs.payStatus, payTableError(error), "error");
    await loadPayItems();
  });

  syncPayItemForm();
}

// Modifica di una voce "Rimborso", anche in un mese già validato: se il mese è
// validato aggiorna anche l'importo validato, così fattura e PDF restano coerenti.
async function editReimbursement(itemId) {
  const item = state.payItemsAll.find((i) => String(i.id) === String(itemId));
  if (!item) return;
  const ans = prompt(`Importo del rimborso (€)${item.description ? ` · ${item.description}` : ""}:`, Number(item.amount).toFixed(2));
  if (ans === null) return;
  const txt = String(ans).trim().replace(/[€\s]/g, "");
  const amount = Math.round(Number(txt.includes(",") ? txt.replace(/\./g, "").replace(",", ".") : txt) * 100) / 100;
  if (!Number.isFinite(amount) || amount < 0) return setStatus(refs.payStatus, "Importo non valido.", "error");
  const diff = Math.round((amount - Number(item.amount)) * 100) / 100;
  if (!diff) return;

  const v = state.validations.find((x) => x.month === item.month);
  if (v?.sent_at && !confirm(`La fattura di ${monthName(item.month.slice(0, 7)).toLowerCase()} è già stata inviata il ${formatDate(v.sent_at)}.\n\nModifico comunque il rimborso? Il nuovo totale andrà comunicato o la fattura reinviata.`)) return;

  const { error } = await supabaseClient.from("payslip_items").update({ amount }).eq("id", item.id);
  if (error) return setStatus(refs.payStatus, payTableError(error), "error");

  if (v) {
    const details = { ...(v.details || {}) };
    if (Array.isArray(details.items)) {
      let done = false;
      details.items = details.items.map((i) => {
        if (!done && i.kind === "Rimborso" && Number(i.amount) === Number(item.amount) && (i.description || "") === (item.description || "")) {
          done = true; return { ...i, amount };
        }
        return i;
      });
    }
    const res = await supabaseClient.from("payslip_validations").update({
      amount: Math.round((Number(v.amount) + diff) * 100) / 100,
      bonus_amount: Math.round((Number(v.bonus_amount || 0) + diff) * 100) / 100,
      details
    }).eq("id", v.id);
    if (res.error) return setStatus(refs.payStatus, `Rimborso aggiornato, ma importo validato no: ${res.error.message}`, "error");
  }
  setStatus(refs.payStatus, `Rimborso aggiornato a ${fmtEur(amount)}${v ? ` (totale validato ${fmtEur(Number(v.amount) + diff)})` : ""}.`, "success");
  await loadPayItems();
}

async function fetchEmployeePay() {
  return supabaseClient
    .from("employee_pay")
    .select("*");
}

function payTableError(error) {
  const msg = error?.message || "";
  // Colonna mancante -> script non ancora eseguito (o eseguito in versione vecchia)
  const col = msg.match(/'([a-z_]+)' column of '([a-z_]+)'/i) || msg.match(/column [a-z_]+\.([a-z_]+) does not exist/i);
  if (col) {
    const scriptFor = {
      billing_email: "supabase_billing.sql", billing_name: "supabase_billing.sql", billing_address: "supabase_billing.sql",
      tax_id: "supabase_billing.sql", bank_holder: "supabase_billing.sql", bank_name: "supabase_billing.sql",
      iban: "supabase_billing.sql", bic_swift: "supabase_billing.sql", pay_type: "supabase_billing.sql",
      sent_at: "supabase_billing.sql", sent_to: "supabase_billing.sql"
    };
    const script = scriptFor[col[1]] || "l'ultimo script SQL del repository";
    return `Database da aggiornare: manca il campo "${col[1]}". Esegui ${script} nel SQL Editor di Supabase.`;
  }
  const table = msg.match(/relation "?(?:public\.)?([a-z_]+)"? does not exist/i) || msg.match(/table '(?:public\.)?([a-z_]+)'/i);
  if (table) {
    const scriptFor = {
      employee_pay: "supabase_payroll.sql", payslip_items: "supabase_payroll.sql",
      leave_adjustments: "supabase_validations.sql", payslip_validations: "supabase_validations.sql"
    };
    return `Database da aggiornare: manca la tabella "${table[1]}". Esegui ${scriptFor[table[1]] || "lo script SQL indicato nel README"} nel SQL Editor di Supabase.`;
  }
  return msg;
}

function getPay(employeeId) {
  const r = state.payData[employeeId] || {};
  return {
    jobTitle: r.job_title || "",
    department: r.department || "",
    contractStart: r.contract_start || "",
    payType: r.pay_type === "fixed" ? "fixed" : "daily",
    // fisso: salario inserito, daily rate = equivalente giornaliero (÷ 228)
    // daily: daily rate inserito, salario = daily rate × 228
    dailyRate: r.pay_type === "fixed"
      ? (Number(r.annual_salary) || 0) / ANNUAL_PAID_DAYS
      : Number(r.daily_rate) || 0,
    annualSalary: r.pay_type === "fixed" ? Number(r.annual_salary) || 0 : annualFromRate(r.daily_rate),
    notes: r.notes || "",
    billingName: r.billing_name || "",
    billingEmail: r.billing_email || "",
    billingAddress: r.billing_address || "",
    taxId: r.tax_id || "",
    bankHolder: r.bank_holder || "",
    bankName: r.bank_name || "",
    iban: r.iban || "",
    bic: r.bic_swift || "",
    billingSelfUpdatedAt: r.billing_self_updated_at || null
  };
}

function monthBounds(ym) {
  const [y, m] = ym.split("-").map(Number);
  const start = `${y}-${String(m).padStart(2, "0")}-01`;
  const last = new Date(y, m, 0).getDate();
  const end = `${y}-${String(m).padStart(2, "0")}-${String(last).padStart(2, "0")}`;
  return { year: y, month: m, start, end };
}

// Giorni lavorativi di una richiesta che cadono dentro [from, to]
function clippedWorkingDays(req, from, to) {
  const s = req.startDate > from ? req.startDate : from;
  const e = req.endDate < to ? req.endDate : to;
  const days = e < s ? 0 : countWorkingDays(s, e);
  return req.halfDay ? Math.min(days, 1) * 0.5 : days;
}

function sumDays(employeeId, from, to, { type, status }) {
  return state.requests
    .filter((r) => r.employeeId === employeeId &&
                   (!type || r.type === type) &&
                   (!status || r.status === status))
    .reduce((sum, r) => sum + clippedWorkingDays(r, from, to), 0);
}

// ---------------------------------------------------------------------
// Giorni lavorabili / lavorati per mese (con modifiche manuali dell'HR)
// ---------------------------------------------------------------------
const DAYS_LEAVE_YEAR = 2026; // anno in cui le ferie = lavorabili − lavorati

async function loadMonthDays(employeeId) {
  if (!supabaseClient) return;
  let q = supabaseClient.from("month_days").select("employee_id, month, workable_days, worked_days");
  if (employeeId) q = q.eq("employee_id", employeeId);
  const res = await q;
  if (res.error) {
    state.monthDaysAvailable = false;
    console.error(res.error);
  } else {
    state.monthDaysAvailable = true;
    if (!employeeId) state.monthDays = {};
    res.data.forEach((r) => {
      state.monthDays[`${r.employee_id}|${r.month.slice(0, 7)}`] = {
        workable: r.workable_days == null ? null : Number(r.workable_days),
        worked: r.worked_days == null ? null : Number(r.worked_days)
      };
    });
  }
  // Admin: giorni lavorati validati di tutti i dipendenti (per il saldo ferie)
  if (!employeeId && state.profile?.role === "admin") {
    const v = await supabaseClient.from("payslip_validations").select("employee_id, month, worked_days");
    if (!v.error) {
      state.valDays = {};
      v.data.forEach((r) => { state.valDays[`${r.employee_id}|${r.month.slice(0, 7)}`] = Number(r.worked_days) || 0; });
    }
  }
}

// Giorni lavorabili da calendario (lun-ven esclusi festivi infrasettimanali),
// dal giorno di inizio contratto se cade nel mese
function calendarWorkable(pay, ym) {
  const { start, end } = monthBounds(ym);
  const cs = pay?.contractStart;
  if (cs && cs > end) return 0;
  return countWorkingDays(cs && cs > start ? cs : start, end);
}

function monthDaysInfo(employeeId, pay, ym) {
  const key = `${employeeId}|${ym}`;
  const ov = state.monthDays[key] || {};
  const calcWorkable = calendarWorkable(pay, ym);
  const validated = key in state.valDays ? state.valDays[key] : null;
  const workable = ov.workable != null ? ov.workable : calcWorkable;
  const worked = ov.worked != null ? ov.worked : validated;
  return {
    workable, worked, calcWorkable, validated,
    workableEdited: ov.workable != null,
    workedEdited: ov.worked != null,
    counted: worked != null // mese validato o con giorni lavorati inseriti a mano
  };
}

// Ferie godute nell'anno = somma (lavorabili − lavorati) dei mesi conteggiati
function daysBasedLeave(employee, pay, year) {
  let used = 0, months = 0;
  for (let m = 1; m <= 12; m++) {
    const d = monthDaysInfo(employee.id, pay, `${year}-${String(m).padStart(2, "0")}`);
    if (!d.counted) continue;
    months += 1;
    used += Math.max(d.workable - d.worked, 0);
  }
  return { used, months };
}

async function saveMonthDays(employeeId, ym, field, raw) {
  const key = `${employeeId}|${ym}`;
  const cur = { workable: null, worked: null, ...(state.monthDays[key] || {}) };
  const val = raw === "" || raw == null ? null : Number(raw);
  if (val != null && (!Number.isFinite(val) || val < 0 || val > 31)) return "Valore non valido (0-31).";
  cur[field] = val;
  const { start } = monthBounds(ym);
  let error;
  if (cur.workable == null && cur.worked == null) {
    ({ error } = await supabaseClient.from("month_days").delete().eq("employee_id", employeeId).eq("month", start));
    if (!error) delete state.monthDays[key];
  } else {
    ({ error } = await supabaseClient.from("month_days").upsert({
      employee_id: employeeId, month: start,
      workable_days: cur.workable, worked_days: cur.worked,
      updated_at: new Date().toISOString(), updated_by: state.profile.id
    }));
    if (!error) state.monthDays[key] = cur;
  }
  if (error) {
    return /month_days|relation|does not exist|schema cache/i.test(error.message || "")
      ? "Per salvare i giorni modificati esegui prima supabase_month_days.sql nel SQL Editor di Supabase."
      : error.message;
  }
  return "";
}

function computeLeaveBalance(employee, pay, year) {
  const quota = employee.annualQuota ?? DEFAULT_QUOTA;
  const from = `${year}-01-01`;
  const to = `${year}-12-31`;

  // Pro-rata se il contratto inizia durante l'anno (mesi interi dal mese di inizio)
  let months = 12;
  if (pay.contractStart) {
    const [cy, cm] = pay.contractStart.split("-").map(Number);
    if (cy > year) months = 0;
    else if (cy === year) months = 12 - cm + 1;
  }
  const total = Math.round(((quota * months) / 12) * 2) / 2;

  // 2026: ferie godute = giorni lavorabili − giorni lavorati (mesi validati
  // o modificati a mano). Altri anni: richieste di ferie approvate.
  const daysMode = year === DAYS_LEAVE_YEAR;
  const db = daysMode ? daysBasedLeave(employee, pay, year) : null;
  const usedRaw = daysMode ? db.used : sumDays(employee.id, from, to, { type: "Ferie", status: "Approved" });
  const offset = state.leaveAdj[`${employee.id}|${year}`] || 0;
  const used = Math.max(usedRaw - offset, 0);
  const pending = sumDays(employee.id, from, to, { type: "Ferie", status: "Pending" });
  const permessi = sumDays(employee.id, from, to, { type: "Permesso", status: "Approved" });
  const malattia = sumDays(employee.id, from, to, { type: "Malattia", status: "Approved" });

  return { quota, months, total, used, usedRaw, offset, pending, permessi, malattia, remaining: total - used,
    daysMode, daysMonths: db ? db.months : 0 };
}

// Dati fattura inseriti a mano per dipendente+mese (finché il mese non è validato;
// alla validazione vengono salvati nello snapshot)
const PAY_OV_KEY = "mbi-pay-overrides";

function readPayOverrides() {
  try { return JSON.parse(localStorage.getItem(PAY_OV_KEY)) || {}; } catch { return {}; }
}

// Dati fattura condivisi HR/dipendente (tabella invoice_drafts). Se la tabella
// non c'è ancora, si usa il salvataggio locale del browser come prima.
async function loadDrafts(employeeId) {
  if (!supabaseClient) return;
  let q = supabaseClient.from("invoice_drafts").select("employee_id, month, invoice_number, description, days, total");
  if (employeeId) q = q.eq("employee_id", employeeId);
  const { data, error } = await q;
  if (error) {
    state.draftsAvailable = !/invoice_drafts|relation|does not exist/i.test(error.message || "");
    console.error(error);
    return;
  }
  state.draftsAvailable = true;
  const next = employeeId
    ? Object.fromEntries(Object.entries(state.drafts).filter(([k]) => !k.startsWith(`${employeeId}|`)))
    : {};
  data.forEach((r) => {
    const d = {
      number: r.invoice_number || "",
      description: r.description || "",
      days: r.days == null ? "" : String(Number(r.days)),
      total: r.total == null ? "" : String(Number(r.total))
    };
    Object.keys(d).forEach((k) => { if (d[k] === "") delete d[k]; });
    next[`${r.employee_id}|${r.month.slice(0, 7)}`] = d;
  });
  state.drafts = next;

  // Admin: porta nel database i dati fattura salvati finora solo in questo browser
  if (!employeeId && state.profile?.role === "admin") {
    Object.entries(readPayOverrides()).forEach(([k, val]) => {
      if (next[k] || !val || !Object.keys(val).length) return;
      const [emp, ym] = k.split("|");
      if (!emp || !/^\d{4}-\d{2}$/.test(ym || "")) return;
      state.drafts[k] = { ...val };
      saveDraft(emp, ym);
    });
  }
}

function getPayOverride(employeeId, ym) {
  const key = `${employeeId}|${ym}`;
  if (state.drafts[key]) return { ...state.drafts[key] };
  return readPayOverrides()[key] || {};
}

const draftTimers = {};

function setPayOverride(employeeId, ym, patch) {
  const key = `${employeeId}|${ym}`;
  const cur = { ...getPayOverride(employeeId, ym), ...patch };
  Object.keys(cur).forEach((k) => { if (cur[k] === "" || cur[k] == null) delete cur[k]; });
  try {
    const all = readPayOverrides();
    if (Object.keys(cur).length) all[key] = cur; else delete all[key];
    localStorage.setItem(PAY_OV_KEY, JSON.stringify(all));
  } catch { /* storage non disponibile */ }
  if (!state.draftsAvailable || !supabaseClient) return;
  state.drafts[key] = cur;
  clearTimeout(draftTimers[key]);
  draftTimers[key] = setTimeout(() => saveDraft(employeeId, ym), 700);
}

async function saveDraft(employeeId, ym) {
  const d = state.drafts[`${employeeId}|${ym}`] || {};
  const month = `${ym}-01`;
  const num = (v) => (v === undefined || v === "" || !Number.isFinite(Number(v)) ? null : Math.round(Number(v) * 100) / 100);
  const empty = !Object.keys(d).length;
  const { error } = empty
    ? await supabaseClient.from("invoice_drafts").delete().eq("employee_id", employeeId).eq("month", month)
    : await supabaseClient.from("invoice_drafts").upsert({
        employee_id: employeeId,
        month,
        invoice_number: d.number || "",
        description: d.description || "",
        days: num(d.days),
        total: num(d.total),
        updated_at: new Date().toISOString(),
        updated_by: state.profile?.id || null
      });
  if (error) {
    console.error(error);
    if (/invoice_drafts|relation|does not exist/i.test(error.message || "")) state.draftsAvailable = false;
    const node = state.activeView === "mycard" ? refs.myStatus : refs.payStatus;
    setStatus(node, `Dati fattura non salvati: ${error.message}`, "error");
  }
}

// Tariffa in vigore nel mese: ultima voce dello storico con decorrenza <= inizio mese.
// Senza storico (o prima della prima voce) vale la tariffa attuale della scheda.
function payAt(employeeId, pay, ym) {
  const hist = state.rateHistory[employeeId];
  if (!hist?.length) return pay;
  const monthStart = `${ym}-01`;
  const row = [...hist].reverse().find((h) => h.valid_from <= monthStart);
  if (!row) return pay;
  const fixed = row.pay_type === "fixed";
  return {
    ...pay,
    payType: fixed ? "fixed" : "daily",
    dailyRate: fixed ? (Number(row.annual_salary) || 0) / ANNUAL_PAID_DAYS : Number(row.daily_rate) || 0,
    annualSalary: fixed ? Number(row.annual_salary) || 0 : annualFromRate(row.daily_rate)
  };
}

async function loadRateHistory(employeeId) {
  let q = supabaseClient.from("employee_rate_history")
    .select("employee_id, valid_from, pay_type, daily_rate, annual_salary").order("valid_from", { ascending: true });
  if (employeeId) q = q.eq("employee_id", employeeId);
  const { data, error } = await q;
  if (error) return; // tabella non ancora creata: si usa la tariffa attuale
  const map = {};
  data.forEach((r) => (map[r.employee_id] ||= []).push(r));
  state.rateHistory = employeeId ? { ...state.rateHistory, [employeeId]: map[employeeId] || [] } : map;
}

function computePayslip(employee, pay, ym) {
  pay = payAt(employee.id, pay, ym);
  const { year, start, end } = monthBounds(ym);
  const rate = effectiveRate(pay, year);
  const effStart = pay.contractStart && pay.contractStart > start ? pay.contractStart : start;
  const notStarted = pay.contractStart && pay.contractStart > end;

  const workingDays = notStarted ? 0 : countWorkingDays(effStart, end);
  const absence = (type) => notStarted ? 0
    : sumDays(employee.id, effStart, end, { type, status: "Approved" });
  const ferie = absence("Ferie");
  const permessi = absence("Permesso");
  const malattia = absence("Malattia");
  const computedWorked = Math.max(workingDays - ferie - permessi - malattia, 0);
  const ov = getPayOverride(employee.id, ym);
  const daysOv = ov.days !== undefined && ov.days !== "" && Number.isFinite(Number(ov.days)) && Number(ov.days) >= 0
    ? Number(ov.days) : null;
  const worked = pay.payType !== "fixed" && daysOv != null ? daysOv : computedWorked;

  // Ferie non retribuite (il daily rate è già calcolato su 228 giorni)
  const paidFerie = 0;
  const unpaidFerie = ferie;

  // Compenso base
  let base, fixedMonthly = 0, fixedRatio = 1;
  if (pay.payType === "fixed") {
    // Fisso: fattura mensile = salario annuo ÷ 12. Assenze non scalate.
    fixedMonthly = Math.round((pay.annualSalary / 12) * 100) / 100;
    fixedRatio = notStarted ? 0 : 1;
    base = fixedMonthly * fixedRatio;
  } else {
    base = worked * rate;
  }
  const ferieAmount = 0;
  const items = itemsForMonth(start);
  const bonus = items.reduce((s, i) => s + Number(i.amount || 0), 0);

  // Importo totale modificato a mano: la differenza va sul compenso base
  const computedTotal = Math.round((base + ferieAmount + bonus) * 100) / 100;
  const totalOv = ov.total !== undefined && ov.total !== "" && Number.isFinite(Number(ov.total)) && Number(ov.total) >= 0
    ? Math.round(Number(ov.total) * 100) / 100 : null;
  if (totalOv != null) base = totalOv - ferieAmount - bonus;

  return {
    payType: pay.payType, fixedMonthly, fixedRatio,
    computedWorked, daysEdited: pay.payType !== "fixed" && daysOv != null,
    invoiceNo: ov.number || "", description: ov.description || "",
    computedTotal, totalEdited: totalOv != null,
    year, rate, start, end, effStart, workingDays, ferie, paidFerie, unpaidFerie,
    permessi, malattia, worked, base, ferieAmount, bonus, items,
    total: totalOv != null ? totalOv : computedTotal
  };
}

function normalizeIban(v) {
  return String(v || "").replace(/\s+/g, "").toUpperCase();
}

function formatIban(v) {
  return normalizeIban(v).replace(/(.{4})/g, "$1 ").trim();
}

// Controllo standard ISO 13616 (mod 97)
function isValidIban(v) {
  const iban = normalizeIban(v);
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(iban)) return false;
  if (iban.startsWith("IT") && iban.length !== 27) return false;
  const moved = (iban.slice(4) + iban.slice(0, 4))
    .replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));
  let rem = 0;
  for (const ch of moved) rem = (rem * 10 + Number(ch)) % 97;
  return rem === 1;
}

function syncIbanHint() {
  const v = normalizeIban(refs.empIban.value);
  refs.empIbanHint.textContent = !v ? "" : isValidIban(v) ? "✓ IBAN valido" : "IBAN non valido";
  refs.empIbanHint.classList.toggle("ok", Boolean(v) && isValidIban(v));
  refs.empIbanHint.classList.toggle("bad", Boolean(v) && !isValidIban(v));
}

function syncSalaryField() {
  const fixed = refs.empPayType.value === "fixed";
  refs.empRate.readOnly = fixed;
  refs.empRate.tabIndex = fixed ? -1 : 0;
  refs.empSalary.readOnly = !fixed;
  refs.empSalary.tabIndex = fixed ? 0 : -1;

  refs.empRateBox.classList.toggle("hidden", fixed);

  if (fixed) {
    const salary = Number(refs.empSalary.value);
    refs.empRate.value = salary > 0 ? (salary / ANNUAL_PAID_DAYS).toFixed(2) : "";
    refs.empRateHint.textContent = salary > 0
      ? `Fattura mensile: ${fmtEur(salary / 12)} (salario ÷ 12)`
      : "Inserisci il salario annuo";
  } else {
    const rate = Number(refs.empRate.value);
    refs.empRateLabel.textContent = "Daily rate (€)";
    refs.empRateSub.textContent = "";
    refs.empSalary.value = rate > 0 ? annualFromRate(rate).toFixed(2) : "";
    refs.empRateHint.textContent = `Calcolato: daily rate × ${ANNUAL_PAID_DAYS} giorni`;
  }
}

// =====================================================================
// ELENCO DIPENDENTI (home della sezione)
// =====================================================================

function currentYm() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function openDirectory() {
  state.empMode = "list";
  syncEmployeeMode();
  renderDirectory();
  loadDirectoryData();
}

async function openEmployee(id, tab) {
  state.empMode = "detail";
  state.empTab = tab || "profile";
  state.selectedEmployeeId = id;
  state.payItemsAll = [];
  state.validations = [];
  setStatus(refs.empStatus, "");
  setStatus(refs.payStatus, "");
  syncEmployeeMode();
  renderEmployeeSheet();
  window.scrollTo({ top: 0, behavior: "smooth" });
  await loadPayItems();
}

// Sotto-tab della scheda dipendente (admin): Scheda / Fatture / Rimborsi spese
function syncEmployeeTabs(employee) {
  const inv = refs.empModInvoicing ? refs.empModInvoicing.checked : employee?.invoicingEnabled !== false;
  const exp = employee?.expensesEnabled !== false;
  const tabInv = document.getElementById("empTabInvoices");
  const tabExp = document.getElementById("empTabExpenses");
  tabInv?.classList.toggle("hidden", employee?.invoicingEnabled === false);
  tabExp?.classList.toggle("hidden", !exp);
  if ((state.empTab === "invoices" && employee?.invoicingEnabled === false) ||
      (state.empTab === "expenses" && !exp)) state.empTab = "profile";
  const tab = state.empTab || "profile";
  document.querySelectorAll("[data-emp-tab]").forEach((b) => b.classList.toggle("is-active", b.dataset.empTab === tab));
  document.querySelectorAll("[data-emp-pane]").forEach((p) => p.classList.toggle("hidden", p.dataset.empPane !== tab));
  // I dati di fatturazione/bancari servono solo se la fatturazione è attiva
  document.querySelectorAll("#empForm .inv-field, #empForm .module-inv-only").forEach((n) => n.classList.toggle("hidden", !inv));
}

document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-emp-tab]");
  if (!t) return;
  state.empTab = t.dataset.empTab;
  syncEmployeeTabs(getEmployeeById(state.selectedEmployeeId));
});
document.addEventListener("change", (e) => {
  if (e.target.id === "empModInvoicing") syncEmployeeTabs(getEmployeeById(state.selectedEmployeeId));
});

// Notifiche email (Edge Function send-notifications)
async function callNotifications(payload, btn) {
  const status = refs.empStatus;
  if (btn) btn.disabled = true;
  setStatus(status, "Invio email…");
  try {
    const { data, error } = await supabaseClient.functions.invoke("send-notifications", { body: payload });
    if (error) {
      let msg = error.message;
      try { msg = (await error.context.json()).error || msg; } catch (_) { /* risposta non JSON */ }
      throw new Error(/not found|404|Failed to send/i.test(msg)
        ? "servizio email non ancora attivo: pubblica la Edge Function send-notifications (vedi README)"
        : msg);
    }
    const list = data?.sent || (data?.status ? [data] : []);
    const sent = list.filter((x) => x.status === "sent").length;
    const err = list.find((x) => x.status === "error");
    if (err) throw new Error(err.error);
    setStatus(status, sent ? `Email inviata a ${list.filter((x) => x.status === "sent").map((x) => x.to).join(", ")}.`
      : "Nessuna email da inviare (fattura già validata o promemoria già inviato).", "success");
  } catch (e) {
    setStatus(status, `Email non inviata: ${e.message}`, "error");
  } finally {
    if (btn) btn.disabled = false;
  }
}

document.addEventListener("click", (e) => {
  if (e.target.id === "empTestMail") {
    callNotifications({ event: "test", employee_id: state.selectedEmployeeId }, e.target);
  } else if (e.target.id === "empRemindInvoice") {
    const emp = getEmployeeById(state.selectedEmployeeId);
    if (!confirm(`Inviare a ${emp?.fullName || "questo dipendente"} il promemoria per la fattura di ${monthName(currentYm()).toLowerCase()}?`)) return;
    callNotifications({ event: "invoice_reminder", mode: "upcoming", employee_ids: [state.selectedEmployeeId] }, e.target);
  }
});

function syncEmployeeMode() {
  const list = state.empMode !== "detail";
  refs.empDirectory.classList.toggle("hidden", !list);
  refs.empDetail.classList.toggle("hidden", list);
}

// Validazioni e voci del mese corrente per tutti i dipendenti
async function loadDirectoryData() {
  if (!supabaseClient || state.profile?.role !== "admin") return;
  const ym = currentYm();
  const { start } = monthBounds(ym);
  const [valRes, itemsRes, histRes] = await Promise.all([
    supabaseClient.from("payslip_validations").select("employee_id, month, amount, sent_at").eq("month", start),
    supabaseClient.from("payslip_items").select("employee_id, month, kind, description, days, amount").eq("month", start),
    // Fatturato: tutte le fatture validate dei mesi chiusi (prima del mese corrente)
    supabaseClient.from("payslip_validations").select("employee_id, month, amount").lt("month", start)
  ]);
  state.dir = {
    ym,
    validations: valRes.error ? [] : valRes.data,
    items: itemsRes.error ? [] : itemsRes.data,
    history: histRes.error ? [] : histRes.data
  };
  renderDirectory();
}

function ymShift(ym, delta) {
  const [y, m] = ym.split("-").map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

// Fatturato validato di un dipendente (mese corrente escluso):
// mode "m" = ultimi N mesi chiusi, mode "f" = ultime N fatture validate
function dirRevenue(employeeId, ym, dir, n, mode = "m") {
  const to = monthBounds(ym).start;
  let list = (dir?.history || []).filter((h) => h.employee_id === employeeId && h.month < to);
  if (mode === "f") {
    list = list.slice().sort((a, b) => b.month.localeCompare(a.month)).slice(0, n);
  } else {
    const from = monthBounds(ymShift(ym, -n)).start;
    list = list.filter((h) => h.month >= from);
  }
  const months = list.map((h) => h.month.slice(0, 7)).sort();
  return {
    amount: list.reduce((sum, h) => sum + Number(h.amount || 0), 0),
    count: list.length,
    first: months[0] || null,
    last: months[months.length - 1] || null
  };
}

function initials(name) {
  return String(name || "?").trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join("").toUpperCase();
}

function directoryRow(employee, ym, dir) {
  const pay = getPay(employee.id);
  const year = Number(ym.slice(0, 4));
  const lb = computeLeaveBalance(employee, pay, year);

  // Fattura del mese: importo validato se presente, altrimenti simulazione con le voci di quel dipendente
  const saved = state.payItemsAll;
  state.payItemsAll = (dir?.items || []).filter((i) => i.employee_id === employee.id);
  const ps = computePayslip(employee, pay, ym);
  state.payItemsAll = saved;
  const v = (dir?.validations || []).find((x) => x.employee_id === employee.id);

  const missing = [
    !(pay.payType === "fixed" ? pay.annualSalary : pay.dailyRate) && "compenso",
    employee.invoicingEnabled !== false && !pay.iban && "IBAN",
    !pay.contractStart && "inizio contratto"
  ].filter(Boolean);

  const noInv = employee.invoicingEnabled === false;
  return { employee, pay, lb, ps, v, missing, noInv, amount: noInv ? 0 : (v ? Number(v.amount) : ps.total) };
}

// Scostamento oltre il 5% tra importo modificato a mano e calcolo
const ANOMALY_THRESHOLD = 0.05;
function anomalyOf(r) {
  if (r.v || !r.ps.totalEdited || !r.ps.computedTotal) return 0;
  const diff = (r.ps.total - r.ps.computedTotal) / r.ps.computedTotal;
  return Math.abs(diff) > ANOMALY_THRESHOLD ? diff : 0;
}
function anomalyNote(r) {
  const d = anomalyOf(r);
  return d ? `<span class="dir-warn">Scostamento ${d > 0 ? "+" : ""}${(d * 100).toFixed(1).replace(".", ",")}% dal calcolo</span>` : "";
}

function renderDirectory() {
  if (!refs.dirBody || state.profile?.role !== "admin") return;
  const ym = state.dir?.ym || currentYm();
  const dir = state.dir && state.dir.ym === ym ? state.dir : null;
  const rows = state.employees.map((e) => directoryRow(e, ym, dir))
    .sort((a, b) => a.employee.fullName.localeCompare(b.employee.fullName, "it"));

  // Filtri
  const depts = [...new Set(rows.map((r) => r.pay.department).filter(Boolean))].sort((a, b) => a.localeCompare(b, "it"));
  const curDept = refs.dirDept.value;
  refs.dirDept.innerHTML = `<option value="">Tutti i dipartimenti</option>` +
    depts.map((d) => `<option value="${escapeHtml(d)}" ${d === curDept ? "selected" : ""}>${escapeHtml(d)}</option>`).join("");
  const q = refs.dirSearch.value.trim().toLowerCase();
  const prefs = dirPrefs();
  const hiddenSet = new Set(prefs.hiddenEmps);
  const showHidden = el("dirShowHidden")?.checked;
  const matching = rows.filter((r) =>
    (!curDept || r.pay.department === curDept) &&
    (!q || [r.employee.fullName, r.employee.email, r.pay.jobTitle, r.pay.department].join(" ").toLowerCase().includes(q)));
  const shown = matching.filter((r) => showHidden || !hiddenSet.has(r.employee.id));
  const hiddenCount = rows.filter((r) => hiddenSet.has(r.employee.id)).length;
  applyDirColumns(prefs);
  const revMode = prefs.revPeriod[0];
  const revN = Number(prefs.revPeriod.slice(1));
  const revFrom = ymShift(ym, -revN);
  const revTo = ymShift(ym, -1);
  if (el("dirRevMonths")) el("dirRevMonths").value = prefs.revPeriod;
  if (el("dirRevHead")) {
    el("dirRevHead").textContent = revMode === "f"
      ? (revN === 1 ? "Ultima fattura" : `Ultime ${revN} fatture`)
      : (revN === 1 ? "Fatturato ultimo mese" : `Fatturato ${revN} mesi`);
    el("dirRevHead").title = revMode === "f"
      ? `Somma delle ultime ${revN} fatture validate di ciascuno (mese corrente escluso)`
      : (revN === 1 ? monthName(revTo) : `${monthName(revFrom)} – ${monthName(revTo)} (fatture validate)`);
  }
  el("dirShowHiddenWrap")?.classList.toggle("hidden", !hiddenCount);
  if (el("dirShowHiddenLabel")) el("dirShowHiddenLabel").textContent = `Mostra nascosti (${hiddenCount})`;

  // Riepilogo
  const monthLabel = monthName(ym);
  const total = rows.reduce((s, r) => s + r.amount, 0);
  const billable = rows.filter((r) => !r.noInv);
  const validated = billable.filter((r) => r.v).length;
  const sent = billable.filter((r) => r.v?.sent_at).length;
  const incomplete = rows.filter((r) => r.missing.length).length;
  refs.dirMetrics.innerHTML = [
    ["Dipendenti attivi", rows.length, `${depts.length} dipartiment${depts.length === 1 ? "o" : "i"}`],
    [`Fatture ${monthLabel.toLowerCase()}`, fmtEur(total), "validato o simulato"],
    ["Validate", `${validated}/${billable.length}`, `${sent} inviate`],
    ["Schede incomplete", incomplete, incomplete ? "mancano dati (vedi elenco)" : "tutto in ordine"]
  ].map(([label, value, sub]) => `
    <article class="metric-card">
      <span class="metric-label">${label}</span>
      <strong class="metric-value">${value}</strong>
      <span class="metric-detail">${sub}</span>
    </article>`).join("");

  refs.dirMonthHead.textContent = `Fattura ${monthLabel.toLowerCase()}`;
  refs.dirCount.textContent = (shown.length === rows.length ? `${rows.length} dipendenti` : `${shown.length} di ${rows.length}`)
    + (hiddenCount && !showHidden ? ` · ${hiddenCount} nascost${hiddenCount === 1 ? "o" : "i"}` : "");

  refs.dirBody.innerHTML = shown.length ? shown.map((r) => {
    const { employee, pay, lb, v, missing } = r;
    const noInvBadge = r.noInv ? `<span class="badge neutral">Fatturazione off</span>` : "";
    const comp = pay.payType === "fixed"
      ? (pay.annualSalary ? `${fmtEur(pay.annualSalary)}<span class="dir-sub">fisso annuo</span>` : "-")
      : (pay.dailyRate ? `${fmtEur(pay.dailyRate)}<span class="dir-sub">al giorno</span>` : "-");
    const status = v
      ? (v.sent_at ? `<span class="badge Approved">Inviata</span>` : `<span class="badge neutral">Validata</span>`)
      : `<span class="badge Pending">Da validare</span>`;
    const isHidden = hiddenSet.has(employee.id);
    return `
      <tr data-emp="${employee.id}" tabindex="0"${isHidden ? ` class="dir-row-hidden"` : ""}>
        <td>
          <div class="dir-person">
            <span class="dir-avatar">${escapeHtml(initials(employee.fullName))}</span>
            <div>
              <strong>${escapeHtml(employee.fullName)}</strong>
              <span class="dir-sub">${escapeHtml(employee.email || "")}</span>
              ${missing.length ? `<span class="dir-warn">Manca: ${missing.join(", ")}</span>` : ""}
            </div>
          </div>
        </td>
        <td data-col="role">${escapeHtml(pay.jobTitle || "-")}<span class="dir-sub">${escapeHtml(pay.department || "Nessun dipartimento")}</span></td>
        <td class="num" data-col="pay">${comp}</td>
        <td class="num ${lb.remaining < 0 ? "negative-text" : ""}" data-col="leave">${fmtDays(lb.remaining)} gg<span class="dir-sub">su ${fmtDays(lb.total)}</span></td>
        <td class="num" data-col="invoice">${r.noInv ? `<span class="muted">-</span>` : `${fmtEur(r.amount)}<span class="dir-sub">${v ? "validato" : (r.ps.totalEdited || r.ps.daysEdited)
          ? `modificato a mano · calcolato ${fmtEur(r.ps.computedTotal)}` : "simulato"}</span>${anomalyNote(r)}`}</td>
        <td data-col="status">${noInvBadge || status}</td>
        <td class="num" data-col="revenue">${(() => {
          const rev = dirRevenue(employee.id, ym, dir, revN, revMode);
          if (!rev.count) return `<span class="muted">-</span>`;
          const span = rev.first === rev.last ? shortYm(rev.first) : `${shortYm(rev.first)} – ${shortYm(rev.last)}`;
          return `${fmtEur(rev.amount)}<span class="dir-sub">${rev.count} ${rev.count === 1 ? "fattura" : "fatture"} · ${span}</span>`;
        })()}</td>
        <td class="dir-hide-cell">
          <button type="button" class="dir-hide-btn" data-dir-toggle="${employee.id}"
            title="${isHidden ? "Mostra di nuovo in elenco" : "Nascondi dall'elenco"}">${isHidden ? "Mostra" : "Nascondi"}</button>
        </td>
      </tr>`;
  }).join("") : `<tr><td colspan="8" class="empty-state">${matching.length
    ? `Tutti i dipendenti trovati sono nascosti: spunta «Mostra nascosti».` : "Nessun dipendente corrisponde ai filtri."}</td></tr>`;
}

// ---- Elenco dipendenti: colonne e persone nascoste (preferenze per admin, salvate nel browser) ----
const DIR_COLS = ["role", "pay", "leave", "invoice", "status", "revenue"];
const DIR_REV_PERIODS = ["m12", "m6", "m3", "m1", "f12", "f6", "f3", "f1"];

function shortYm(ym) {
  if (!ym) return "";
  const [y, m] = ym.split("-").map(Number);
  return new Intl.DateTimeFormat("it-IT", { month: "short", year: "2-digit" }).format(new Date(y, m - 1, 1));
}

function dirPrefsKey() {
  return `hr.dirPrefs.${state.profile?.id || "anon"}`;
}

function dirPrefs() {
  try {
    const p = JSON.parse(localStorage.getItem(dirPrefsKey()) || "{}");
    return {
      hiddenCols: Array.isArray(p.hiddenCols) ? p.hiddenCols.filter((c) => DIR_COLS.includes(c)) : [],
      hiddenEmps: Array.isArray(p.hiddenEmps) ? p.hiddenEmps.map(String) : [],
      // revMonths: vecchia preferenza (solo mesi), convertita nel nuovo formato
      revPeriod: DIR_REV_PERIODS.includes(p.revPeriod) ? p.revPeriod
        : (DIR_REV_PERIODS.includes(`m${p.revMonths}`) ? `m${p.revMonths}` : "m12")
    };
  } catch (_) {
    return { hiddenCols: [], hiddenEmps: [], revPeriod: "m12" };
  }
}

function saveDirPrefs(p) {
  try { localStorage.setItem(dirPrefsKey(), JSON.stringify(p)); } catch (_) { /* storage non disponibile */ }
}

function applyDirColumns(prefs = dirPrefs()) {
  const table = el("dirTable");
  if (!table) return;
  DIR_COLS.forEach((c) => table.classList.toggle(`hide-col-${c}`, prefs.hiddenCols.includes(c)));
  document.querySelectorAll("[data-dir-col]").forEach((box) => { box.checked = !prefs.hiddenCols.includes(box.dataset.dirCol); });
}

function wireDirectoryPrefs() {
  document.querySelectorAll("[data-dir-col]").forEach((box) => box.addEventListener("change", () => {
    const p = dirPrefs();
    const col = box.dataset.dirCol;
    p.hiddenCols = box.checked ? p.hiddenCols.filter((c) => c !== col) : [...new Set([...p.hiddenCols, col])];
    saveDirPrefs(p);
    applyDirColumns(p);
  }));
  el("dirShowHidden")?.addEventListener("change", renderDirectory);
  el("dirRevMonths")?.addEventListener("change", (e) => {
    const p = dirPrefs();
    p.revPeriod = e.target.value;
    delete p.revMonths;
    saveDirPrefs(p);
    renderDirectory();
  });
  // Clic su "Nascondi"/"Mostra": non apre la scheda del dipendente
  refs.dirBody.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-dir-toggle]");
    if (!btn) return;
    e.stopImmediatePropagation();
    const id = btn.dataset.dirToggle;
    const p = dirPrefs();
    p.hiddenEmps = p.hiddenEmps.includes(id) ? p.hiddenEmps.filter((x) => x !== id) : [...p.hiddenEmps, id];
    saveDirPrefs(p);
    renderDirectory();
  }, true);
  // Chiudi il menu colonne cliccando fuori
  document.addEventListener("click", (e) => {
    const menu = el("dirColsMenu");
    if (menu?.open && !menu.contains(e.target)) menu.open = false;
  });
}

function renderEmployeeSheet() {
  if (!refs.empSelect || state.profile?.role !== "admin") return;
  syncEmployeeMode();
  if (state.empMode !== "detail") { renderDirectory(); return; }

  const employees = state.employees;
  refs.empEmpty.classList.toggle("hidden", employees.length > 0);
  refs.empSheet.classList.toggle("hidden", employees.length === 0);
  if (!employees.length) return;

  if (!employees.some((e) => e.id === state.selectedEmployeeId)) {
    state.selectedEmployeeId = employees[0].id;
  }

  refs.empSelect.innerHTML = employees.map((e) =>
    `<option value="${e.id}" ${e.id === state.selectedEmployeeId ? "selected" : ""}>${escapeHtml(e.fullName)}</option>`
  ).join("");

  const departments = [...new Set(Object.values(state.payData).map((r) => r.department).filter(Boolean))].sort();
  refs.departmentList.innerHTML = departments.map((d) => `<option value="${escapeHtml(d)}"></option>`).join("");

  const employee = getEmployeeById(state.selectedEmployeeId);
  const pay = getPay(employee.id);

  // Intestazione
  refs.empName.textContent = employee.fullName;
  refs.empMeta.textContent = [
    pay.jobTitle || "Ruolo non impostato",
    pay.department || "Dipartimento non impostato",
    employee.email,
    pay.contractStart ? `dal ${formatDate(pay.contractStart)}` : null
  ].filter(Boolean).join(" · ");

  // Form (non sovrascrivere mentre l'admin sta scrivendo)
  if (!refs.empForm.contains(document.activeElement) || refs.empForm.dataset.for !== employee.id) {
    refs.empForm.dataset.for = employee.id;
    refs.empJobTitle.value = pay.jobTitle;
    refs.empDepartment.value = pay.department;
    refs.empContractStart.value = pay.contractStart;
    refs.empPayType.value = pay.payType;
    refs.empRate.value = pay.payType === "daily" ? (pay.dailyRate || "") : "";
    refs.empSalary.value = pay.payType === "fixed" ? (pay.annualSalary || "") : "";
    syncSalaryField();
  resetFixPay();
    refs.empQuota.value = employee.annualQuota ?? DEFAULT_QUOTA;
    refs.empNotes.value = pay.notes;
    if (refs.empModInvoicing) refs.empModInvoicing.checked = employee.invoicingEnabled !== false;
    if (refs.empModInvoiceHistory) refs.empModInvoiceHistory.checked = employee.invoiceHistoryEnabled === true;
    if (refs.empModExpenses) refs.empModExpenses.checked = employee.expensesEnabled !== false;
    if (refs.empModEmail) refs.empModEmail.checked = employee.emailNotifications !== false;
    refs.empBillingName.value = pay.billingName;
    const selfUpd = document.getElementById("empBillingSelfUpdated");
    if (selfUpd) selfUpd.textContent = pay.billingSelfUpdatedAt ? ` · aggiornati dal dipendente il ${formatDate(pay.billingSelfUpdatedAt)}` : "";
    refs.empBillingEmail.value = pay.billingEmail;
    refs.empBillingEmail.placeholder = employee.email;
    refs.empBillingAddress.value = pay.billingAddress;
    refs.empTaxId.value = pay.taxId;
    refs.empBankHolder.value = pay.bankHolder;
    refs.empBankHolder.placeholder = pay.billingName || employee.fullName;
    refs.empBankName.value = pay.bankName;
    refs.empIban.value = formatIban(pay.iban);
    refs.empBic.value = pay.bic;
    syncIbanHint();
  }

  // Saldo ferie (anno del mese selezionato)
  const year = Number(state.payMonth.slice(0, 4));
  const lb = computeLeaveBalance(employee, pay, year);
  refs.leaveYearLabel.textContent = year;
  refs.leaveTotal.textContent = `${fmtDays(lb.total)} gg`;
  refs.leaveTotalDetail.textContent = lb.months < 12
    ? `Pro-rata ${lb.months}/12 di ${lb.quota} gg`
    : `Quota annua ${lb.quota} gg`;
  refs.leaveUsed.textContent = `${fmtDays(lb.used)} gg`;
  const usedDetail = document.getElementById("leaveUsedDetail");
  if (usedDetail) usedDetail.textContent = lb.daysMode
    ? `Lavorabili − lavorati (${lb.daysMonths} ${lb.daysMonths === 1 ? "mese" : "mesi"})`
    : "Ferie approvate nell'anno";
  refs.leavePending.textContent = `${fmtDays(lb.pending)} gg`;
  refs.leaveRemaining.textContent = `${fmtDays(lb.remaining)} gg`;
  refs.leaveRemaining.classList.toggle("negative", lb.remaining < 0);
  refs.leaveBar.style.width = `${lb.total ? Math.min(100, Math.round((lb.used / lb.total) * 100)) : 0}%`;
  refs.leaveResetUsed.classList.toggle("hidden", !lb.used);
  refs.leaveUndoReset.classList.toggle("hidden", !lb.offset);
  refs.leaveResetPending.classList.toggle("hidden", !lb.pending);
  if (lb.offset) refs.leaveTotalDetail.textContent += ` · azzerati ${fmtDays(lb.offset)} gg godute`;
  refs.leaveOther.textContent = `Altre assenze approvate nell'anno: Permessi ${fmtDays(lb.permessi)} gg · Malattia ${fmtDays(lb.malattia)} gg`;

  const rate = effectiveRate(pay, year);
  refs.kpiRateBox.classList.toggle("hidden", pay.payType === "fixed");
  if (pay.payType !== "fixed") {
    refs.kpiRateLabel.textContent = "Daily rate";
    refs.kpiRate.textContent = rate ? fmtEur(rate) : "-";
  }
  refs.kpiSalary.textContent = pay.annualSalary ? fmtEur(pay.annualSalary) : "-";
  refs.kpiLeave.textContent = `${fmtDays(lb.remaining)} gg`;

  syncEmployeeTabs(employee);
  renderPayslip(employee, pay);
  const box = document.getElementById("empExpenses");
  if (box) box.innerHTML = expensesCardMarkup(employee.id, state.payItemsAll, true);
}

function renderPayslip(employee, pay) {
  const ps = computePayslip(employee, pay, state.payMonth);

  const fixed = ps.payType === "fixed";
  const rows = [fixed ? `
    <tr>
      <td>Compenso mensile (salario annuo ÷ 12)</td>
      <td class="num"></td>
      <td class="num"></td>
      <td class="num">${fmtEur(ps.base)}</td>
      <td></td>
    </tr>` : `
    <tr>
      <td>Retribuzione giorni lavorati${ps.daysEdited ? ` <span class="muted">(modificati a mano, calcolati ${fmtDays(ps.computedWorked)})</span>` : ""}</td>
      <td class="num">${fmtDays(ps.worked)}</td>
      <td class="num">${fmtEur(ps.totalEdited && ps.worked ? ps.base / ps.worked : ps.rate)}</td>
      <td class="num">${fmtEur(ps.base)}</td>
      <td></td>
    </tr>`];

  if (ps.ferie && !fixed) {
    rows.push(`
      <tr class="pay-info">
        <td>Ferie godute (non retribuite)</td>
        <td class="num">${fmtDays(ps.unpaidFerie)}</td>
        <td class="num">${fmtEur(0)}</td>
        <td class="num">${fmtEur(0)}</td>
        <td></td>
      </tr>`);
  }

  const validation = getValidation(state.payMonth);
  state.payItems = ps.items;
  ps.items.forEach((i) => {
    rows.push(`
      <tr>
        <td><span class="badge ${i.kind === "Rimborso" ? "neutral" : "Approved"}">${i.kind === "Ferie pagate" ? "Ferie liquidate" : i.kind === "Bonus" ? "Bonus extra" : escapeHtml(i.kind)}</span>
            ${i.description ? `<span class="muted"> ${escapeHtml(i.description)}</span>` : ""}</td>
        <td class="num">${i.days != null ? fmtDays(i.days) : ""}</td>
        <td class="num">${i.days != null && Number(i.days) ? fmtEur(i.amount / i.days) : ""}</td>
        <td class="num">${fmtEur(i.amount)}</td>
        <td class="num">${i.kind === "Rimborso" ? `<button type="button" class="action-button neutral" data-edit-item="${i.id}" title="Modifica importo">✎</button>` : ""}
          ${validation ? "" : `<button type="button" class="action-button reject" data-delete-item="${i.id}" title="Elimina">✕</button>`}</td>
      </tr>`);
  });

  refs.payBody.innerHTML = rows.join("");
  refs.payTotal.innerHTML = ps.totalEdited
    ? `${fmtEur(ps.total)} <span class="muted">(a mano, calcolato ${fmtEur(ps.computedTotal)})</span>`
    : fmtEur(ps.total);

  const parts = [`Giorni lavorativi nel mese: ${ps.workingDays}`];
  if (ps.effStart !== ps.start) parts[0] += ` (dal ${formatDate(ps.effStart)}, inizio contratto)`;
  parts.push(`Ferie ${fmtDays(ps.ferie)}`, `Permessi ${fmtDays(ps.permessi)}`, `Malattia ${fmtDays(ps.malattia)}`);
  parts.push(`→ Giorni lavorati ${fmtDays(ps.worked)}`);
  const rateNote = fixed
    ? (pay.annualSalary > 0
        ? ` Salario fisso: ${fmtEur(pay.annualSalary)} ÷ 12 = ${fmtEur(ps.fixedMonthly)} al mese; ferie, permessi e malattia non riducono il compenso.`
        : " — Imposta il salario fisso annuo nei dati contrattuali.")
    : (pay.annualSalary > 0
        ? ` Salario annuo = ${fmtEur(ps.rate)} × ${ANNUAL_PAID_DAYS} giorni = ${fmtEur(pay.annualSalary)}.`
        : " — Imposta il daily rate nei dati contrattuali.");
  refs.payDaysDetail.textContent = fixed
    ? (pay.annualSalary > 0
        ? `Salario annuo ${fmtEur(pay.annualSalary)} ÷ 12 = ${fmtEur(ps.fixedMonthly)} al mese. Ferie, permessi e malattia non riducono la fattura.`
        : "Imposta il salario annuo nei dati contrattuali.")
    : parts.join(" · ") + "." + rateNote;
  state.lastPayslip = { employee, pay, ps, validation };
  renderInvoiceFields(ps, validation);

  // Barra validazione
  const monthLabel = monthName(state.payMonth);
  if (validation) {
    const changed = Math.abs(Number(validation.amount) - ps.total) >= 0.01;
    refs.payValidation.innerHTML = `
      <div class="validation-box validated">
        <div>
          <strong>✓ ${monthLabel} validato: ${fmtEur(validation.amount)}</strong>
          <span class="metric-detail">il ${formatDate(validation.validated_at)}${validation.validated_by ? ` da ${escapeHtml(getEmployeeById(validation.validated_by)?.fullName || "admin")}` : ""}</span>
          ${validation.sent_at
            ? `<span class="metric-detail sent-line">✉ Inviata il ${formatDate(validation.sent_at)} a ${escapeHtml(validation.sent_to || "")}</span>`
            : ""}
          ${changed ? `<span class="validation-warn">Attenzione: con i dati attuali il mese varrebbe ${fmtEur(ps.total)}. L'importo validato resta ${fmtEur(validation.amount)}.</span>` : ""}
        </div>
        <div class="validation-actions">
          <button type="button" class="primary-button" data-validation="send">${validation.sent_at ? "Invia di nuovo" : "Invia fattura"}</button>
          <button type="button" class="action-button neutral" data-validation="undo">Annulla validazione</button>
        </div>
      </div>`;
  } else {
    refs.payValidation.innerHTML = `
      <div class="validation-box">
        <div>
          <strong>${monthLabel}: da validare</strong>
          <span class="metric-detail">Validando, l'importo di ${fmtEur(ps.total)} viene registrato nel fatturato e il mese non è più modificabile.</span>
        </div>
        <button type="button" class="primary-button" data-validation="validate" ${ps.total > 0 ? "" : "disabled"}>Valida importo</button>
      </div>`;
  }
  refs.payItemForm.classList.toggle("is-locked", Boolean(validation));
  [...refs.payItemForm.elements].forEach((el) => { el.disabled = Boolean(validation); });

  renderInvoiceHistory(employee, pay);
  renderForecast(employee, pay);
}

function renderInvoiceFields(ps, validation) {
  const d = validation?.details || {};
  const locked = Boolean(validation);
  const vals = locked
    ? { number: d.invoice_number || "", description: d.description || "", days: d.days_edited ? String(validation.worked_days) : "",
        total: d.total_edited ? String(validation.amount) : "" }
    : { number: ps.invoiceNo, description: ps.description, days: ps.daysEdited ? String(ps.worked) : "",
        total: ps.totalEdited ? String(ps.total) : "" };
  const set = (input, value) => { if (document.activeElement !== input) input.value = value; };
  set(refs.payInvNumber, vals.number);
  set(refs.payInvDesc, vals.description);
  set(refs.payInvDays, vals.days);
  set(refs.payInvTotal, vals.total);
  refs.payInvTotal.placeholder = ps.computedTotal.toFixed(2);
  refs.payInvTotalHint.textContent = `Calcolato: ${fmtEur(ps.computedTotal)} (vuoto = automatico)`;
  refs.payInvNumber.placeholder = nextInvoiceNo(state.payMonth, state.validations);
  refs.payInvDesc.placeholder = defaultInvoiceDescription(state.payMonth, ps.payType !== "fixed");
  refs.payInvDays.placeholder = fmtDays(ps.computedWorked);
  refs.payInvDaysHint.textContent = `Calcolati: ${fmtDays(ps.computedWorked)} (vuoto = automatico)`;
  refs.payInvDaysWrap.classList.toggle("hidden", ps.payType === "fixed");
  refs.payInvoiceForm.classList.toggle("is-locked", locked);
  [...refs.payInvoiceForm.elements].forEach((el) => { el.disabled = locked; });
}

function syncPayItemForm() {
  const isFerie = refs.payItemKind.value === "Ferie pagate";
  const isBonus = refs.payItemKind.value === "Bonus";
  refs.payItemDaysWrap.classList.toggle("hidden", !isFerie);
  refs.payItemAmountWrap.classList.toggle("hidden", isFerie);
  refs.payItemRefWrap?.classList.toggle("hidden", !isBonus);
  if (isBonus) {
    if (refs.payItemRef && !refs.payItemRef.value) refs.payItemRef.value = state.payMonth || currentYm();
    if (refs.payItemDesc.value === "Rimborso spese") refs.payItemDesc.value = "";
    return;
  }
  // Rimborso: propone il totale ancora da rimborsare
  if (!isFerie && state.selectedEmployeeId && !refs.payItemAmount.value) {
    const due = expenseBalance(state.selectedEmployeeId, state.payItemsAll).due;
    if (due > 0) {
      refs.payItemAmount.value = due.toFixed(2);
      if (!refs.payItemDesc.value) refs.payItemDesc.value = "Rimborso spese";
    }
  }
}

async function loadPayItems() {
  if (!supabaseClient || state.profile?.role !== "admin" || !state.selectedEmployeeId) return;
  const empId = state.selectedEmployeeId;
  const [itemsRes, valRes] = await Promise.all([
    supabaseClient.from("payslip_items")
      .select("id, month, kind, description, days, amount, created_at")
      .eq("employee_id", empId)
      .order("created_at", { ascending: true }),
    supabaseClient.from("payslip_validations")
      .select("*")
      .eq("employee_id", empId)
      .order("month", { ascending: true }),
    loadClaims(empId)
  ]);
  if (empId !== state.selectedEmployeeId) return; // nel frattempo è cambiato dipendente

  state.payItemsAll = itemsRes.error ? [] : itemsRes.data;
  state.validations = valRes.error ? [] : valRes.data;
  if (!valRes.error) {
    Object.keys(state.valDays).forEach((k) => { if (k.startsWith(`${empId}|`)) delete state.valDays[k]; });
    state.validations.forEach((v) => { state.valDays[`${empId}|${v.month.slice(0, 7)}`] = Number(v.worked_days) || 0; });
  }
  const err = itemsRes.error || valRes.error;
  if (err) setStatus(refs.payStatus, payTableError(err), "error");
  renderEmployeeSheet();
}

function itemsForMonth(monthStart) {
  return state.payItemsAll.filter((i) => i.month === monthStart);
}

function getValidation(ym) {
  const { start } = monthBounds(ym);
  return state.validations.find((v) => v.month === start);
}

function monthName(ym) {
  const label = new Intl.DateTimeFormat("it-IT", { month: "long", year: "numeric" })
    .format(new Date(`${monthBounds(ym).start}T12:00:00`));
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function renderInvoiceHistory(employee, pay) {
  const year = Number(state.payMonth.slice(0, 4));
  const now = new Date();
  const currentYm = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const startYm = pay.contractStart ? pay.contractStart.slice(0, 7) : null;

  let totSim = 0, totVal = 0, open = 0, validatedCount = 0;
  let totWorkable = 0, totWorked = 0, countedMonths = 0;
  let totOrd = 0, totExtraDays = 0, totExtraEur = 0, totBonus = 0, totOther = 0, totOverDays = 0, totOverEur = 0;
  const rows = [];
  for (let m = 1; m <= 12; m++) {
    const ym = `${year}-${String(m).padStart(2, "0")}`;
    if (startYm && ym < startYm) continue;
    const ps = computePayslip(employee, pay, ym);
    const v = getValidation(ym);
    const future = ym > currentYm;
    totSim += ps.total;
    // Giorni lavorabili (lun-ven esclusi festivi infrasettimanali) e lavorati,
    // modificabili a mano dall'HR
    const d = monthDaysInfo(employee.id, pay, ym);
    // Totale anno: solo i mesi validati o con giorni lavorati inseriti a mano
    if (d.counted) { totWorkable += d.workable; totWorked += d.worked; countedMonths += 1; }
    const estimate = !d.counted && !future ? fmtDays(ps.worked) : "";
    const daysCell = `
      <span class="days-edit">
        <input type="number" class="days-input ${d.workableEdited ? "is-edited" : ""}" min="0" max="31" step="0.5"
          data-days-month="${ym}" data-days-field="workable" value="${d.workable}"
          placeholder="${d.calcWorkable}" title="${d.workableEdited ? `Modificato a mano (calendario: ${d.calcWorkable}). Svuota per ripristinare.` : "Giorni lavorabili da calendario: modifica per correggere"}" />
        <span class="muted">/</span>
        <input type="number" class="days-input ${d.workedEdited ? "is-edited" : ""}" min="0" max="31" step="0.5"
          data-days-month="${ym}" data-days-field="worked" value="${d.worked != null ? d.worked : ""}"
          placeholder="${estimate ? `~${estimate}` : "-"}"
          title="${d.workedEdited ? `Modificato a mano${d.validated != null ? ` (fattura: ${fmtDays(d.validated)})` : ""}. Svuota per ripristinare.` : d.validated != null ? "Giorni della fattura validata: modifica per correggere" : "Mese non validato: scrivi per inserire i giorni lavorati"}" />
      </span>`;
    if (v) { totVal += Number(v.amount); validatedCount += 1; }
    else if (!future) open += ps.total;

    // Split del validato: ordinario (lavorabili − ferie maturate nel mese) + giorni extra + bonus + altre voci
    let split = null;
    if (v) {
      const det = v.details || {};
      const its = Array.isArray(det.items) ? det.items : [];
      const bonus = its.filter((i) => i.kind === "Bonus").reduce((s, i) => s + (Number(i.amount) || 0), 0);
      const days = d.worked != null ? d.worked : Number(v.worked_days) || 0;
      const fixedV = (det.pay_type || pay.payType) === "fixed";
      const base = det.base != null ? Number(det.base) : (Number(v.worked_days) || 0) * (Number(v.daily_rate) || 0);
      const rate = !fixedV && Number(v.worked_days) ? base / Number(v.worked_days) : Number(v.daily_rate) || 0;
      const extraDays = fixedV ? 0 : Math.round((days - ordinaryDays(pay, ym)) * 100) / 100;
      const extraEur = Math.round(extraDays * rate * 100) / 100;
      const overDays = fixedV ? 0 : Math.max(Math.round((days - monthWeekdays(pay, ym).mine) * 100) / 100, 0);
      const overEur = Math.round(overDays * rate * 100) / 100;
      const ord = Math.round((base - extraEur) * 100) / 100;
      const other = Math.round((Number(v.amount) - base - bonus) * 100) / 100;
      split = { fixedV, extraDays, extraEur, overDays, overEur, ord, bonus, other };
      totOrd += ord; totExtraDays += extraDays; totExtraEur += extraEur; totBonus += bonus; totOther += other;
      totOverDays += overDays; totOverEur += overEur;
    }
    const sgn = (x, f) => `${x > 0 ? "+" : x < 0 ? "−" : ""}${f(Math.abs(x))}`;
    const splitCells = split
      ? `<td class="num">${fmtEur(split.ord)}</td>
         <td class="num ${split.extraDays > 0 ? "inv-extra-pos" : split.extraDays < 0 ? "inv-extra-neg" : ""}">${split.fixedV ? "–" : `${sgn(split.extraEur, fmtEur)}<span class="dir-sub">${sgn(split.extraDays, fmtDays)} gg</span>`}</td>
         <td class="num ${split.overDays > 0 ? "inv-extra-over" : ""}">${split.overDays > 0 ? `${fmtEur(split.overEur)}<span class="dir-sub">${fmtDays(split.overDays)} gg</span>` : "–"}</td>
         <td class="num">${split.bonus ? fmtEur(split.bonus) : "–"}</td>
         <td class="num">${Math.abs(split.other) >= 0.01 ? fmtEur(split.other) : "–"}</td>`
      : `<td class="num">-</td><td class="num">-</td><td class="num">-</td><td class="num">-</td><td class="num">-</td>`;

    const status = v
      ? (v.sent_at
          ? `<span class="badge Approved">Validato</span> <span class="badge neutral" title="${escapeHtml(v.sent_to || "")}">Inviata ${formatDate(v.sent_at)}</span>`
          : `<span class="badge Approved">Validato</span>`)
      : future ? `<span class="badge disabled">Futuro</span>` : `<span class="badge Pending">Da validare</span>`;
    rows.push(`
      <tr data-month="${ym}" class="inv-row ${ym === state.payMonth ? "is-selected" : ""}">
        <td>${monthName(ym)}</td>
        <td class="num">${daysCell}</td>
        <td class="num">${fmtEur(ps.total)}</td>
        <td class="num"><strong>${v ? fmtEur(v.amount) : "-"}</strong></td>
        ${splitCells}
        <td>${status}</td>
      </tr>`);
  }

  refs.invYearLabel.textContent = year;
  refs.invBody.innerHTML = rows.join("") ||
    `<tr><td colspan="10" class="empty-state">Contratto non ancora iniziato in questo anno.</td></tr>`;
  const setT = (id, txt) => { const el = document.getElementById(id); if (el) el.innerHTML = txt; };
  setT("invTotOrd", validatedCount ? fmtEur(totOrd) : "-");
  setT("invTotExtra", validatedCount && pay.payType !== "fixed"
    ? `${totExtraEur > 0 ? "+" : totExtraEur < 0 ? "−" : ""}${fmtEur(Math.abs(totExtraEur))}<span class="dir-sub">${totExtraDays > 0 ? "+" : totExtraDays < 0 ? "−" : ""}${fmtDays(Math.abs(totExtraDays))} gg</span>` : "-");
  setT("invTotOver", validatedCount && pay.payType !== "fixed" && totOverDays > 0 ? `${fmtEur(totOverEur)}<span class="dir-sub">${fmtDays(totOverDays)} gg</span>` : validatedCount ? "–" : "-");
  setT("invTotBonus", validatedCount ? fmtEur(totBonus) : "-");
  setT("invTotOther", validatedCount ? fmtEur(totOther) : "-");
  const totDaysEl = document.getElementById("invTotDays");
  if (totDaysEl) totDaysEl.textContent = countedMonths ? `${fmtDays(totWorkable)} / ${fmtDays(totWorked)}` : "-";
  refs.invTotSim.textContent = fmtEur(totSim);
  refs.invTotVal.textContent = fmtEur(totVal);
  refs.invYearValidated.textContent = fmtEur(totVal);
  refs.invYearCount.textContent = `${validatedCount} ${validatedCount === 1 ? "mese validato" : "mesi validati"}`;
  refs.invYearOpen.textContent = fmtEur(open);

  const allTime = state.validations.reduce((s, v) => s + Number(v.amount), 0);
  refs.invAllTime.textContent = fmtEur(allTime);
  const first = state.validations[0]?.month;
  refs.invAllTimeCount.textContent = state.validations.length
    ? `${state.validations.length} ${state.validations.length === 1 ? "mese validato" : "mesi validati"} dal ${monthName(first.slice(0, 7)).toLowerCase()}`
    : "Nessun mese validato";
}

async function validateMonth() {
  const ctx = state.lastPayslip;
  if (!ctx || getValidation(state.payMonth)) return;
  const { employee, ps } = ctx;
  const label = monthName(state.payMonth);
  const invNo = ps.invoiceNo || nextInvoiceNo(state.payMonth, state.validations);
  const dup = duplicateInvoiceNo(invNo, state.payMonth, state.validations);
  if (dup) return setStatus(refs.payStatus, `Il numero fattura "${invNo}" è già usato per ${monthName(dup.month.slice(0, 7))}. Cambialo prima di validare.`, "error");
  if (!confirm(`Validare ${label} di ${employee.fullName} per ${fmtEur(ps.total)}?\n\nL'importo viene registrato nel fatturato e il mese non sarà più modificabile (puoi annullare la validazione).`)) return;

  const { error } = await supabaseClient.from("payslip_validations").insert({
    employee_id: employee.id,
    month: ps.start,
    amount: ps.total,
    daily_rate: Math.round(ps.rate * 100) / 100,
    worked_days: ps.worked,
    paid_leave: ps.paidFerie,
    bonus_amount: Math.round(ps.bonus * 100) / 100,
    details: {
      pay_type: ps.payType,
      invoice_number: ps.invoiceNo || nextInvoiceNo(state.payMonth, state.validations),
      description: ps.description || "",
      days_edited: ps.daysEdited,
      total_edited: ps.totalEdited,
      fixed_monthly: Math.round(ps.fixedMonthly * 100) / 100,
      working_days: ps.workingDays, ferie: ps.ferie, unpaid_ferie: ps.unpaidFerie,
      permessi: ps.permessi, malattia: ps.malattia,
      base: Math.round(ps.base * 100) / 100, ferie_amount: Math.round(ps.ferieAmount * 100) / 100,
      items: ps.items.map((i) => ({ kind: i.kind, description: i.description, days: i.days, amount: i.amount }))
    },
    validated_by: state.profile.id
  });
  if (error) return setStatus(refs.payStatus, payTableError(error), "error");
  setStatus(refs.payStatus, `${label} validato: ${fmtEur(ps.total)}.`, "success");
  await loadPayItems();
}

async function unvalidateMonth() {
  const v = getValidation(state.payMonth);
  if (!v) return;
  const sentNote = v.sent_at ? `\n\nATTENZIONE: la fattura è già stata inviata il ${formatDate(v.sent_at)} a ${v.sent_to}.` : "";
  if (!confirm(`Annullare la validazione di ${monthName(state.payMonth)} (${fmtEur(v.amount)})?\nL'importo verrà tolto dal fatturato.${sentNote}`)) return;
  const { error } = await supabaseClient.from("payslip_validations").delete().eq("id", v.id);
  if (error) return setStatus(refs.payStatus, payTableError(error), "error");
  setStatus(refs.payStatus, "Validazione annullata.", "success");
  await loadPayItems();
}

async function resetUsedLeave() {
  const employee = getEmployeeById(state.selectedEmployeeId);
  if (!employee) return;
  const year = Number(state.payMonth.slice(0, 4));
  const lb = computeLeaveBalance(employee, getPay(employee.id), year);
  if (!lb.used) return;
  if (!confirm(`Azzerare le ferie godute ${year} di ${employee.fullName} (${fmtDays(lb.used)} gg)?\n\nLe richieste restano nello storico e le fatture non cambiano: riparte solo il contatore, quindi le residue tornano a ${fmtDays(lb.total)} gg.`)) return;

  const { error } = await supabaseClient.from("leave_adjustments").upsert({
    employee_id: employee.id, year, used_offset: lb.usedRaw,
    updated_at: new Date().toISOString(), updated_by: state.profile.id
  });
  if (error) return setStatus(refs.empStatus, payTableError(error), "error");
  await refreshData();
}

async function undoLeaveReset() {
  const employee = getEmployeeById(state.selectedEmployeeId);
  if (!employee) return;
  const year = Number(state.payMonth.slice(0, 4));
  if (!confirm(`Annullare l'azzeramento ferie ${year} di ${employee.fullName}? Il contatore torna a considerare tutte le ferie approvate dell'anno.`)) return;
  const { error } = await supabaseClient.from("leave_adjustments").delete()
    .eq("employee_id", employee.id).eq("year", year);
  if (error) return setStatus(refs.empStatus, payTableError(error), "error");
  await refreshData();
}

async function resetPendingLeave() {
  const employee = getEmployeeById(state.selectedEmployeeId);
  if (!employee) return;
  const year = Number(state.payMonth.slice(0, 4));
  const ids = state.requests
    .filter((r) => r.employeeId === employee.id && r.type === "Ferie" && r.status === "Pending" &&
                   clippedWorkingDays(r, `${year}-01-01`, `${year}-12-31`) > 0)
    .map((r) => r.id);
  if (!ids.length) return;
  if (!confirm(`Rifiutare ${ids.length} ${ids.length === 1 ? "richiesta" : "richieste"} di ferie in attesa (${year}) di ${employee.fullName}?`)) return;
  const { error } = await supabaseClient.from("leave_requests").update({ status: "Rejected" }).in("id", ids);
  if (error) return setStatus(refs.empStatus, error.message, "error");
  await refreshData();
}

async function saveEmployeeSheet(event) {
  event.preventDefault();
  const employee = getEmployeeById(state.selectedEmployeeId);
  if (!employee) return;

  const ibanRaw = normalizeIban(refs.empIban.value);
  if (ibanRaw && !isValidIban(ibanRaw) &&
      !confirm("L'IBAN inserito non sembra valido (controllo di correttezza fallito). Salvare comunque?")) {
    refs.empIban.focus();
    return;
  }

  const row = {
    employee_id: employee.id,
    job_title: refs.empJobTitle.value.trim(),
    department: refs.empDepartment.value.trim(),
    contract_start: refs.empContractStart.value || null,
    pay_type: refs.empPayType.value === "fixed" ? "fixed" : "daily",
    ...(refs.empPayType.value === "fixed"
      ? {
          annual_salary: Math.round((Number(refs.empSalary.value) || 0) * 100) / 100,
          daily_rate: Math.round(((Number(refs.empSalary.value) || 0) / ANNUAL_PAID_DAYS) * 100) / 100
        }
      : {
          daily_rate: Math.round((Number(refs.empRate.value) || 0) * 100) / 100,
          annual_salary: annualFromRate(refs.empRate.value)
        }),
    notes: refs.empNotes.value.trim(),
    billing_name: refs.empBillingName.value.trim(),
    billing_email: refs.empBillingEmail.value.trim(),
    billing_address: refs.empBillingAddress.value.trim(),
    tax_id: refs.empTaxId.value.trim().toUpperCase(),
    bank_holder: refs.empBankHolder.value.trim(),
    bank_name: refs.empBankName.value.trim(),
    iban: normalizeIban(refs.empIban.value),
    bic_swift: refs.empBic.value.replace(/\s+/g, "").toUpperCase(),
    updated_at: new Date().toISOString()
  };
  const quota = Number(refs.empQuota.value);

  // Cambio tariffa: chiede da quale mese vale, così i mesi precedenti restano alla tariffa vecchia
  const old = state.payData[employee.id];
  const rateChanged = old && (Number(old.daily_rate) || 0) > 0 &&
    ((old.pay_type || "daily") !== row.pay_type ||
     (row.pay_type === "fixed" ? Number(old.annual_salary) !== row.annual_salary : Number(old.daily_rate) !== row.daily_rate));
  let validFrom = null;
  if (rateChanged) {
    const ans = prompt("Il compenso è cambiato. Da quale mese vale il nuovo importo? (AAAA-MM)\n\nI mesi precedenti restano calcolati con il compenso vecchio.", currentYm());
    if (ans === null) return;
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(ans.trim())) return setStatus(refs.empStatus, "Mese non valido: usa il formato AAAA-MM, es. 2026-12.", "error");
    validFrom = `${ans.trim()}-01`;
  }

  setStatus(refs.empStatus, "Salvataggio…");
  const { error } = await supabaseClient.from("employee_pay").upsert(row);
  if (error) return setStatus(refs.empStatus, payTableError(error), "error");

  if (validFrom) {
    const hist = state.rateHistory[employee.id] || [];
    const rows = [];
    if (!hist.length) rows.push({ // prima modifica: salva anche il compenso precedente
      employee_id: employee.id, valid_from: old.contract_start || "2000-01-01", pay_type: old.pay_type || "daily",
      daily_rate: Number(old.daily_rate) || 0, annual_salary: Number(old.annual_salary) || 0 });
    rows.push({ employee_id: employee.id, valid_from: validFrom, pay_type: row.pay_type,
      daily_rate: row.daily_rate, annual_salary: row.annual_salary });
    const h = await supabaseClient.from("employee_rate_history").upsert(rows, { onConflict: "employee_id,valid_from" });
    if (h.error) return setStatus(refs.empStatus, `Scheda salvata, ma storico compensi non aggiornato: ${h.error.message}`, "error");
  }

  if (Number.isFinite(quota) && quota !== employee.annualQuota) {
    const res = await supabaseClient.from("profiles").update({ annual_quota: quota }).eq("id", employee.id);
    if (res.error) return setStatus(refs.empStatus, res.error.message, "error");
  }

  // Funzioni attive per l'utente (fatturazione, rimborsi, notifiche email)
  const mods = {
    invoicing_enabled: Boolean(refs.empModInvoicing?.checked),
    expenses_enabled: Boolean(refs.empModExpenses?.checked),
    email_notifications: Boolean(refs.empModEmail?.checked)
  };
  if (mods.invoicing_enabled !== (employee.invoicingEnabled !== false) ||
      mods.expenses_enabled !== (employee.expensesEnabled !== false) ||
      mods.email_notifications !== (employee.emailNotifications !== false)) {
    const res = await supabaseClient.from("profiles").update(mods).eq("id", employee.id);
    if (res.error) {
      return setStatus(refs.empStatus, /invoicing_enabled|expenses_enabled|email_notifications|column/i.test(res.error.message)
        ? "Scheda salvata, ma le funzioni per utente non sono ancora attive: esegui supabase_modules_notifications.sql su Supabase."
        : `Scheda salvata, ma funzioni utente non aggiornate: ${res.error.message}`, "error");
    }
  }

  // Storico fatture visibile al dipendente (default: nascosto)
  const histOn = Boolean(refs.empModInvoiceHistory?.checked);
  if (refs.empModInvoiceHistory && histOn !== (employee.invoiceHistoryEnabled === true)) {
    const res = await supabaseClient.from("profiles").update({ invoice_history_enabled: histOn }).eq("id", employee.id);
    if (res.error) {
      return setStatus(refs.empStatus, /invoice_history_enabled|column/i.test(res.error.message)
        ? "Scheda salvata, ma lo storico fatture non è ancora attivabile: esegui supabase_invoice_history.sql su Supabase."
        : `Scheda salvata, ma storico fatture non aggiornato: ${res.error.message}`, "error");
    }
  }

  setStatus(refs.empStatus, "Scheda salvata.", "success");
  refs.empForm.dataset.for = "";
  await refreshData();
}

async function addPayItem(event) {
  event.preventDefault();
  const employee = getEmployeeById(state.selectedEmployeeId);
  if (!employee) return;
  const pay = getPay(employee.id);
  const kind = refs.payItemKind.value;
  if (getValidation(state.payMonth)) return setStatus(refs.payStatus, "Mese validato: annulla la validazione per modificarlo.", "error");

  let days = null;
  let amount;
  let refMonth = null;
  let description = refs.payItemDesc.value.trim();
  if (kind === "Bonus") {
    amount = Math.round((Number(refs.payItemAmount.value) || 0) * 100) / 100;
    if (!(amount > 0)) return setStatus(refs.payStatus, "Inserisci l'importo del bonus.", "error");
    const ref = refs.payItemRef?.value || "";
    if (!/^\d{4}-\d{2}$/.test(ref)) return setStatus(refs.payStatus, "Scegli il mese di riferimento del bonus.", "error");
    refMonth = `${ref}-01`;
    description = `${description || "Bonus"} (rif. ${monthName(ref).toLowerCase()})`;
  } else if (kind === "Ferie pagate") {
    const rate = state.lastPayslip?.ps.rate || 0;
    days = Number(refs.payItemDays.value);
    if (!days) return setStatus(refs.payStatus, "Inserisci i giorni di ferie non godute da liquidare.", "error");
    if (!rate) return setStatus(refs.payStatus, "Imposta prima il daily rate.", "error");
    amount = Math.round(days * rate * 100) / 100;
  } else {
    amount = Number(refs.payItemAmount.value);
    if (!amount) return setStatus(refs.payStatus, "Inserisci l'importo del rimborso.", "error");
  }

  const { error } = await supabaseClient.from("payslip_items").insert({
    employee_id: employee.id,
    month: monthBounds(state.payMonth).start,
    kind,
    description,
    days,
    amount,
    ...(refMonth ? { ref_month: refMonth } : {})
  });
  if (error) return setStatus(refs.payStatus, payTableError(error), "error");

  refs.payItemForm.reset();
  syncPayItemForm();
  setStatus(refs.payStatus, "Voce aggiunta.", "success");
  await loadPayItems();
}

function printPayslip() {
  const ctx = state.lastPayslip;
  if (!ctx) return;
  const { employee, pay, ps } = ctx;
  const monthLabel = new Intl.DateTimeFormat("it-IT", { month: "long", year: "numeric" })
    .format(new Date(`${ps.start}T12:00:00`));

  const w = window.open("", "_blank");
  if (!w) return alert("Consenti i popup per stampare la busta paga.");
  w.document.write(`<!doctype html><html lang="it"><head><meta charset="utf-8">
    <title>Payslip ${escapeHtml(employee.fullName)} - ${monthLabel}</title>
    <style>
      body{font-family:Inter,Arial,sans-serif;color:#0f1a2e;margin:40px;font-size:13px}
      h1{font-size:20px;margin:0 0 4px} .muted{color:#6b7a94}
      .sim.ok{background:#e5f7ec;color:#0fa958}
      .sim{display:inline-block;margin-top:6px;padding:2px 8px;border-radius:4px;background:#fff5e0;color:#d68200;font-weight:600;font-size:11px}
      dl{display:grid;grid-template-columns:160px 1fr;gap:4px 12px;margin:20px 0}
      dt{color:#6b7a94} dd{margin:0}
      table{width:100%;border-collapse:collapse;margin-top:10px}
      th,td{padding:8px;border-bottom:1px solid #e4e9f1;text-align:left}
      th{background:#f0f3f8;font-size:11px;text-transform:uppercase;color:#6b7a94}
      .num{text-align:right} tfoot td{font-weight:700;border-top:2px solid #0f1a2e}
    </style></head><body>
    <h1>Marathonbet Italia — Fattura ${monthLabel}</h1>
    ${ctx.validation
      ? `<span class="sim ok">VALIDATO il ${formatDate(ctx.validation.validated_at)} — ${fmtEur(ctx.validation.amount)}</span>`
      : `<span class="sim">SIMULAZIONE — importi lordi, documento non ufficiale</span>`}
    <dl>
      <dt>Dipendente</dt><dd>${escapeHtml(employee.fullName)}</dd>
      <dt>Ruolo</dt><dd>${escapeHtml(pay.jobTitle || "-")}</dd>
      <dt>Dipartimento</dt><dd>${escapeHtml(pay.department || "-")}</dd>
      <dt>Inizio contratto</dt><dd>${pay.contractStart ? formatDate(pay.contractStart) : "-"}</dd>
      <dt>Salario annuo lordo</dt><dd>${pay.annualSalary ? fmtEur(pay.annualSalary) : "-"}</dd>
      ${ps.payType === "fixed"
        ? `<dt>Fattura mensile</dt><dd>${fmtEur(ps.fixedMonthly)} (salario annuo ÷ 12)</dd>`
        : `<dt>Daily rate</dt><dd>${fmtEur(ps.rate)}</dd>`}
      <dt>Giorni lavorativi mese</dt><dd>${ps.workingDays} (ferie ${fmtDays(ps.ferie)}, permessi ${fmtDays(ps.permessi)}, malattia ${fmtDays(ps.malattia)})</dd>
    </dl>
    ${refs.payBody.closest("table").outerHTML.replace(/<button[^>]*>.*?<\/button>/g, "")}
    <p class="muted">Generato il ${formatDate(new Date())}</p>
    <script>window.onload=()=>window.print()<\/script>
    </body></html>`);
  w.document.close();
}

// =====================================================================
// INVIO FATTURA (Outlook + PDF da allegare) - solo mesi validati
// =====================================================================

const JSPDF_URL = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
const AUTOTABLE_URL = "https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js";

function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve();
    const tag = document.createElement("script");
    tag.src = src;
    tag.onload = resolve;
    tag.onerror = () => reject(new Error(`Impossibile caricare ${src}`));
    document.head.appendChild(tag);
  });
}

async function loadPdfLib() {
  if (!window.jspdf) await loadScript(JSPDF_URL);
  if (!window.jspdf?.jsPDF?.API?.autoTable) await loadScript(AUTOTABLE_URL);
  return window.jspdf.jsPDF;
}

// Righe della fattura prese dallo snapshot validato (non cambiano più)
function invoiceLines(v) {
  const d = v.details || {};
  const rate = Number(v.daily_rate) || 0;
  if (d.pay_type === "fixed") {
    const lines = [{ desc: "Compenso fisso mensile", days: null, rate: null, amount: Number(d.base) || 0 }];
    (d.items || []).forEach((i) => lines.push({
      desc: (i.kind === "Ferie pagate" ? "Ferie non godute (liquidazione)" : i.kind === "Bonus" ? "Bonus extra" : i.kind) +
            (i.description ? ` - ${i.description}` : ""),
      days: i.days != null ? Number(i.days) : null,
      rate: i.days ? Number(i.amount) / Number(i.days) : null,
      amount: Number(i.amount) || 0
    }));
    return lines;
  }
  const lines = [{
    desc: "Compenso giorni lavorati",
    days: Number(v.worked_days) || 0,
    rate: d.base != null && Number(v.worked_days) ? Number(d.base) / Number(v.worked_days) : rate,
    amount: d.base != null ? Number(d.base) : (Number(v.worked_days) || 0) * rate
  }];
  (d.items || []).forEach((i) => lines.push({
    desc: (i.kind === "Ferie pagate" ? "Ferie non godute (liquidazione)" : i.kind === "Bonus" ? "Bonus extra" : i.kind) +
          (i.description ? ` - ${i.description}` : ""),
    days: i.days != null ? Number(i.days) : null,
    rate: i.days ? Number(i.amount) / Number(i.days) : null,
    amount: Number(i.amount) || 0
  }));
  return lines;
}

function fmtEurPdf(v) {
  // jsPDF non gestisce lo spazio stretto di Intl: normalizza
  return fmtEur(v).replace(/ | /g, " ");
}

// Committente fisso di tutte le fatture
// Mittente delle email di invio fattura (account Outlook)
const INVOICE_SENDER = "gianluca.gullo@marathonbet.it";

const INVOICE_BILL_TO = {
  name: "Revando Limited",
  lines: ["Room 1403, West Tower, Shun Tak Centre", "168 Connaught Road Central", "Hong Kong"]
};

// Importo allineato a destra con il simbolo € disegnato a parte, staccato
// dalla cifra: alcuni lettori PDF sostituiscono il font e il simbolo
// finiva sopra la prima cifra.
function textEurRight(doc, value, x, y) {
  const num = fmtNumPdf(value);
  doc.text(num, x, y, { align: "right" });
  doc.text("€", x - doc.getTextWidth(num) - doc.getFontSize() * 0.3, y, { align: "right" });
}

function fmtNumPdf(v) {
  // 1.491,22 (separatore migliaia sempre presente)
  const n = Math.round((Number(v) || 0) * 100) / 100;
  const [int, dec] = Math.abs(n).toFixed(2).split(".");
  return (n < 0 ? "-" : "") + int.replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "," + dec;
}

function fmtDateEn(value) {
  return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" })
    .format(value ? new Date(value) : new Date());
}

function monthNameEn(ym) {
  const [y, m] = ym.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" }).format(new Date(y, m - 1, 1));
}

function invoiceNumber(ym) {
  return `INV-${ym.replace("-", "")}`;
}

// Numero proposto: progressivo dopo l'ultima fattura validata dello stesso anno
// (es. 01 → 02, 2026/3 → 2026/4). Se non ce ne sono, resta INV-AAAAMM.
function nextInvoiceNo(ym, validations) {
  const year = ym.slice(0, 4);
  const prev = (validations || [])
    .filter((v) => v.month.slice(0, 4) === year && v.month.slice(0, 7) < ym)
    .sort((a, b) => a.month.localeCompare(b.month))
    .map((v) => v.details?.invoice_number || "")
    .filter((n) => n && !/^INV-\d{6}$/.test(n));
  const last = prev[prev.length - 1];
  const m = last && last.match(/^(.*?)(\d+)(\D*)$/);
  if (!m) return invoiceNumber(ym);
  const next = String(Number(m[2]) + 1).padStart(m[2].length, "0");
  return `${m[1]}${next}${m[3]}`;
}

function duplicateInvoiceNo(no, ym, validations) {
  return (validations || []).find((v) => v.month.slice(0, 4) === ym.slice(0, 4) &&
    v.month.slice(0, 7) !== ym && (v.details?.invoice_number || "").trim() === no.trim());
}

function defaultInvoiceDescription(ym, daily) {
  return daily ? `Services - ${monthNameEn(ym)} (days worked)` : `Services - ${monthNameEn(ym)}`;
}

function invoiceNumberOf(v, ym) {
  return (v.details && v.details.invoice_number) || invoiceNumber(ym);
}

// Righe in inglese per i modelli di fattura
function invoiceLinesEn(v, ym) {
  const period = monthNameEn(ym);
  return invoiceLines(v).map((l, idx) => {
    let desc = l.desc;
    if (idx === 0) desc = (v.details && v.details.description) || defaultInvoiceDescription(ym, l.days != null);
    else desc = desc
      .replace(/^Ferie non godute \(liquidazione\)/, "Unused holidays (settlement)")
      .replace(/^Rimborso/, "Expense refund");
    const qty = l.days != null ? l.days : 1;
    const rate = l.days != null ? (l.rate ?? (qty ? l.amount / qty : l.amount)) : l.amount;
    return { desc, qty, rate, amount: l.amount };
  });
}

// ---------------------------------------------------------------------
// Modelli grafici della fattura (scelti dal dipendente nel tab Fatture)
// ---------------------------------------------------------------------
const INVOICE_TEMPLATES = {
  classic: { label: "Casino",                                          accent: [60, 60, 60],  accent2: [245, 244, 242] },
  modern:  { label: "Sport",    layout: "band",     font: "helvetica", accent: [11, 23, 48],  accent2: [255, 58, 98] },
  minimal: { label: "Tipster",  layout: "minimal",  font: "helvetica", accent: [90, 90, 90],  accent2: [30, 30, 30] },
  elegant: { label: "Jackpot",  layout: "centered", font: "times",     accent: [110, 30, 45], accent2: [110, 30, 45] },
  bold:    { label: "Poker",    layout: "sidebar",  font: "helvetica", accent: [232, 93, 4],  accent2: [232, 93, 4] }
};

// Colori: "principale" (intestazione, tabella) e "secondario" (box del totale,
// dettagli). Ogni dipendente può personalizzarli per ciascun modello.
const rgbToHex = (c) => "#" + c.map((x) => x.toString(16).padStart(2, "0")).join("");
const hexToRgb = (h) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(h || "");
  return m ? [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)) : null;
};
// Testo leggibile sopra un colore: bianco sui colori scuri, quasi nero sui chiari
function contrastText(c) {
  const [r, g, b] = c.map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.45 ? 30 : 255;
}

function readMyInvoiceColorsAll() {
  const own = viewerId() === state.profile?.id;
  const meta = own ? state.session?.user?.user_metadata?.invoice_colors : null;
  if (meta && typeof meta === "object") return meta;
  try { return JSON.parse(localStorage.getItem(`invColors:${viewerId()}`) || "{}") || {}; } catch (_) { return {}; }
}

function myInvoiceColors(template) {
  const def = INVOICE_TEMPLATES[template] || INVOICE_TEMPLATES.classic;
  const saved = readMyInvoiceColorsAll()[template] || {};
  return {
    a: hexToRgb(saved.a) ? saved.a : rgbToHex(def.accent),
    b: hexToRgb(saved.b) ? saved.b : rgbToHex(def.accent2)
  };
}

async function saveMyInvoiceColors(template, colors) {
  const all = { ...readMyInvoiceColorsAll() };
  if (colors) all[template] = colors; else delete all[template];
  try { localStorage.setItem(`invColors:${viewerId()}`, JSON.stringify(all)); } catch (_) { /* storage non disponibile */ }
  if (viewerId() === state.profile?.id && state.session?.user) {
    state.session.user.user_metadata = { ...(state.session.user.user_metadata || {}), invoice_colors: all };
  }
  if (viewerId() === state.profile?.id && supabaseClient) {
    const { data, error } = await supabaseClient.auth.updateUser({ data: { invoice_colors: all } });
    if (!error && data?.user && state.session) state.session.user = data.user;
  }
}

function syncMyColorInputs() {
  const c = myInvoiceColors(myInvoiceTemplate());
  const a = document.getElementById("myColorA"), b = document.getElementById("myColorB");
  if (a) a.value = c.a;
  if (b) b.value = c.b;
}

function myInvoiceTemplate() {
  const own = viewerId() === state.profile?.id;
  const meta = own ? state.session?.user?.user_metadata?.invoice_template : null;
  let local = null;
  try { local = localStorage.getItem(`invTemplate:${viewerId()}`); } catch (_) { /* storage non disponibile */ }
  const t = meta || local;
  return INVOICE_TEMPLATES[t] ? t : "classic";
}

async function saveMyInvoiceTemplate(t) {
  if (!INVOICE_TEMPLATES[t]) return;
  try { localStorage.setItem(`invTemplate:${viewerId()}`, t); } catch (_) { /* storage non disponibile */ }
  if (viewerId() === state.profile?.id && state.session?.user) {
    state.session.user.user_metadata = { ...(state.session.user.user_metadata || {}), invoice_template: t };
  }
  // Salvato anche sul profilo di accesso, così vale su ogni dispositivo
  if (viewerId() === state.profile?.id && supabaseClient) {
    const { data, error } = await supabaseClient.auth.updateUser({ data: { invoice_template: t } });
    if (!error && data?.user && state.session) state.session.user = data.user;
  }
  setStatus(refs.myInvStatus, `Modello fattura: ${INVOICE_TEMPLATES[t].label}.`, "success");
}

async function buildInvoicePdf({ employee, pay, v, ym, template = "classic", colors = null }) {
  const base = INVOICE_TEMPLATES[template] || INVOICE_TEMPLATES.classic;
  const t = { ...base,
    accent: hexToRgb(colors?.a) || base.accent,
    accent2: hexToRgb(colors?.b) || base.accent2 };
  if (!t.layout) return buildInvoicePdfClassic({ employee, pay, v, ym, t });
  const JsPDF = await loadPdfLib();
  const doc = new JsPDF({ unit: "pt", format: "a4" });
  drawStyledInvoice(doc, t, { employee, pay, v, ym });
  return doc;
}

function drawStyledInvoice(doc, t, { employee, pay, v, ym }) {
  const L = 50, R = 545, W = R - L, PW = 595, PH = 842;
  const A = t.accent, B = t.accent2 || t.accent, F = t.font;
  const onA = contrastText(A), onB = contrastText(B);
  const onASoft = onA === 255 ? [200, 206, 220] : 90;
  // Versione leggibile su fondo bianco (i colori molto chiari vengono scuriti)
  const ink = (c) => contrastText(c) === 30 ? c.map((x) => Math.round(x * 0.5)) : c;
  const tint = A.map((c) => Math.round(c + (255 - c) * 0.92));
  const total = Number(v.amount) || 0;
  const today = fmtDateEn(new Date());
  const no = invoiceNumberOf(v, ym);
  const issuerName = pay.billingName || employee.fullName;
  const issuerLines = [
    ...(pay.billingAddress ? pay.billingAddress.split(/\n|,\s*/) : []),
    pay.taxId,
    pay.billingEmail || employee.email
  ].filter(Boolean).map((x) => x.trim()).filter(Boolean);
  const font = (style = "normal", size = 9, color = 50) => {
    doc.setFont(F, style).setFontSize(size);
    Array.isArray(color) ? doc.setTextColor(...color) : doc.setTextColor(color);
  };
  let y;

  // ---- Intestazione -------------------------------------------------
  if (t.layout === "band") {
    doc.setFillColor(...A).rect(0, 0, PW, 128, "F");
    doc.setFillColor(...B).rect(0, 128, PW, 4, "F");
    font("bold", 28, onA); doc.text("INVOICE", L, 66);
    font("normal", 10, onASoft); doc.text(`# ${no}`, L, 86);
    let iy = 46;
    font("bold", 10, onA); doc.text(issuerName, R, iy, { align: "right" });
    font("normal", 8.5, onASoft);
    issuerLines.forEach((l) => { iy += 12; doc.text(l, R, iy, { align: "right" }); });
    y = Math.max(iy, 132) + 40;
  } else if (t.layout === "minimal") {
    let iy = 64;
    font("bold", 11, 30); doc.text(issuerName, L, iy);
    font("normal", 8.5, 120);
    issuerLines.forEach((l) => { iy += 12; doc.text(l, L, iy); });
    font("normal", 24, ink(A)); doc.text("Invoice", R, 72, { align: "right" });
    font("normal", 9, 130); doc.text(`No. ${no}`, R, 90, { align: "right" });
    y = Math.max(iy, 90) + 22;
    doc.setDrawColor(220).setLineWidth(0.5).line(L, y, R, y);
    y += 34;
  } else if (t.layout === "centered") {
    font("bold", 20, ink(A)); doc.text(issuerName, PW / 2, 68, { align: "center" });
    font("normal", 8.5, 90);
    const sub = doc.splitTextToSize(issuerLines.join("  ·  "), W);
    let iy = 84;
    sub.forEach((l) => { doc.text(l, PW / 2, iy, { align: "center" }); iy += 11; });
    iy += 6;
    doc.setDrawColor(...A).setLineWidth(1.2).line(L, iy, R, iy);
    doc.setLineWidth(0.4).line(L, iy + 3, R, iy + 3);
    font("bold", 15, 30); doc.text("I N V O I C E", PW / 2, iy + 32, { align: "center" });
    font("normal", 9, 100); doc.text(`No. ${no}`, PW / 2, iy + 47, { align: "center" });
    y = iy + 82;
  } else { // sidebar
    doc.setFillColor(...A).rect(0, 0, 20, PH, "F");
    font("bold", 36, ink(A)); doc.text("INVOICE", L, 86);
    font("bold", 10, 60); doc.text(`# ${no}`, L, 106);
    let iy = 58;
    font("bold", 10, 30); doc.text(issuerName, R, iy, { align: "right" });
    font("normal", 8.5, 90);
    issuerLines.forEach((l) => { iy += 12; doc.text(l, R, iy, { align: "right" }); });
    y = Math.max(iy, 110) + 22;
    doc.setFillColor(...B).rect(L, y, W, 44, "F");
    font("bold", 10, onB); doc.text("AMOUNT DUE", L + 14, y + 27);
    font("bold", 18, onB); textEurRight(doc, total, R - 14, y + 29);
    y += 80;
  }

  // ---- Bill To + date ------------------------------------------------
  const head = ink(A);
  const billY = y;
  font("bold", 8.5, head); doc.text("BILL TO", L, y);
  font("bold", 10, 30); doc.text(INVOICE_BILL_TO.name, L, y += 15);
  font("normal", 9, 80);
  INVOICE_BILL_TO.lines.forEach((l) => doc.text(l, L, y += 13));
  [["Invoice date", today], ["Terms", "Due on receipt"], ["Due date", today]].forEach(([k, val], i) => {
    const yy = billY + i * 18;
    font("bold", 8.5, head); doc.text(k.toUpperCase(), 400, yy, { align: "right" });
    font("normal", 9, 40); doc.text(val, R, yy, { align: "right" });
  });
  y = Math.max(y, billY + 40) + 30;

  // ---- Voci ------------------------------------------------------------
  const lines = invoiceLinesEn(v, ym);
  const minimal = t.layout === "minimal";
  doc.autoTable({
    startY: y,
    head: [["#", "Description",
      { content: "Qty", styles: { halign: "right" } },
      { content: "Rate", styles: { halign: "right" } },
      { content: "Amount", styles: { halign: "right" } }]],
    body: lines.map((l, i) => [String(i + 1), l.desc, fmtNumPdf(l.qty), fmtNumPdf(l.rate), fmtNumPdf(l.amount)]),
    theme: t.layout === "sidebar" ? "grid" : (minimal ? "plain" : "striped"),
    styles: { font: F, fontSize: 9, cellPadding: { top: 9, bottom: 9, left: 7, right: 7 }, textColor: 40,
      lineColor: t.layout === "sidebar" ? [225, 225, 225] : 230, lineWidth: t.layout === "sidebar" ? 0.5 : 0 },
    headStyles: minimal
      ? { fillColor: false, textColor: ink(A), fontStyle: "bold", fontSize: 8 }
      : { fillColor: A, textColor: onA, fontStyle: "bold", fontSize: 8.5 },
    alternateRowStyles: minimal ? {} : { fillColor: tint },
    columnStyles: {
      0: { cellWidth: 30, halign: "center" },
      2: { cellWidth: 60, halign: "right" },
      3: { cellWidth: 75, halign: "right" },
      4: { cellWidth: 80, halign: "right" }
    },
    didDrawCell: (d) => {
      if (minimal && d.column.index === 0 && (d.section === "head" || d.section === "body")) {
        doc.setDrawColor(225).setLineWidth(0.5).line(L, d.cell.y + d.cell.height, R, d.cell.y + d.cell.height);
      }
    },
    margin: { left: L, right: PW - R }
  });

  // ---- Totali ----------------------------------------------------------
  y = doc.lastAutoTable.finalY + 26;
  const labelX = 420, valX = R - 8;
  font("normal", 9, 90); doc.text("Subtotal", labelX, y, { align: "right" });
  font("normal", 9, 40); doc.text(fmtNumPdf(total), valX, y, { align: "right" });
  y += 18;
  font("normal", 9, 90); doc.text("Total", labelX, y, { align: "right" });
  font("bold", 9, 30); textEurRight(doc, total, valX, y);
  y += 16;
  if (minimal) {
    doc.setDrawColor(...B).setLineWidth(0.8).line(330, y, R, y);
    font("bold", 10, ink(B)); doc.text("Balance due", labelX, y + 22, { align: "right" });
    font("bold", 14, ink(B)); textEurRight(doc, total, valX, y + 23);
  } else if (t.layout === "centered") {
    doc.setDrawColor(...B).setLineWidth(0.8).rect(330, y, R - 330, 36);
    font("bold", 11, ink(B)); doc.text("Balance due", labelX, y + 23, { align: "right" });
    font("bold", 13, ink(B)); textEurRight(doc, total, valX, y + 23);
  } else {
    doc.setFillColor(...B).rect(330, y, R - 330, 36, "F");
    font("bold", 11, onB); doc.text("Balance due", labelX, y + 23, { align: "right" });
    font("bold", 13, onB); textEurRight(doc, total, valX, y + 23);
  }
  y += 86;

  // ---- Pagamento ---------------------------------------------------------
  font("bold", 8.5, head); doc.text("PAYMENT DETAILS", L, y);
  y += 16;
  font("normal", 9.5, 50);
  [
    `Account name: ${pay.bankHolder || pay.billingName || employee.fullName}`,
    pay.bankName ? `Bank: ${pay.bankName}` : null,
    pay.iban ? `IBAN: ${formatIban(pay.iban)}` : null,
    pay.bic ? `BIC/SWIFT: ${pay.bic}` : null
  ].filter(Boolean).forEach((line) => {
    doc.splitTextToSize(line, W).forEach((x) => { doc.text(x, L, y); y += 13; });
  });
  y += 14;
  font("italic", 9, 120); doc.text("Thank you for your business.", L, y);

  // ---- Piè di pagina -------------------------------------------------------
  if (t.layout === "band") {
    doc.setFillColor(...A).rect(0, PH - 26, PW, 26, "F");
    font("normal", 7.5, onASoft); doc.text(`${issuerName}  ·  ${no}`, PW / 2, PH - 10, { align: "center" });
  } else if (t.layout === "centered") {
    doc.setDrawColor(...A).setLineWidth(0.4).line(L, 796, R, 796);
    doc.setLineWidth(1.2).line(L, 799, R, 799);
    font("normal", 7.5, 120); doc.text(no, PW / 2, 814, { align: "center" });
  } else {
    doc.setDrawColor(220).setLineWidth(0.5).line(L, 800, R, 800);
    font("normal", 7, 150); doc.text("1", R, 814, { align: "right" });
  }
}

async function buildInvoicePdfClassic({ employee, pay, v, ym, t = INVOICE_TEMPLATES.classic }) {
  const JsPDF = await loadPdfLib();
  const doc = new JsPDF({ unit: "pt", format: "a4" });
  const L = 50, R = 545, W = R - L;
  const total = Number(v.amount) || 0;
  const today = fmtDateEn(new Date());

  // Emittente (dati del dipendente)
  let y = 62;
  doc.setFont("helvetica", "bold").setFontSize(10).setTextColor(30)
    .text(pay.billingName || employee.fullName, L, y);
  doc.setFont("helvetica", "normal").setFontSize(9).setTextColor(60);
  [
    ...(pay.billingAddress ? pay.billingAddress.split(/\n|,\s*/) : []),
    pay.taxId,
    pay.billingEmail || employee.email
  ].filter(Boolean).forEach((line) => { y += 12; doc.text(line.trim(), L, y); });

  // Intestazione a destra
  doc.setFont("helvetica", "normal").setFontSize(30).setTextColor(20).text("INVOICE", R, 80, { align: "right" });
  doc.setFont("helvetica", "bold").setFontSize(9).setTextColor(40).text(`# ${invoiceNumberOf(v, ym)}`, R, 98, { align: "right" });
  doc.setFontSize(8).text("Balance Due", R, 128, { align: "right" });
  doc.setFontSize(12); textEurRight(doc, total, R, 144);

  // Bill To (fisso: Revando)
  y = Math.max(y, 150) + 46;
  const billY = y;
  doc.setFont("helvetica", "normal").setFontSize(10).setTextColor(60).text("Bill To", L, y);
  doc.setFont("helvetica", "bold").setFontSize(9).setTextColor(30).text(INVOICE_BILL_TO.name, L, y += 13);
  doc.setFont("helvetica", "normal").setTextColor(60);
  INVOICE_BILL_TO.lines.forEach((line) => doc.text(line, L, y += 13));

  // Date e termini
  [["Invoice Date :", today], ["Terms :", "Due on Receipt"], ["Due Date :", today]].forEach(([k, val], i) => {
    const yy = billY + 4 + i * 22;
    doc.setFontSize(10).setTextColor(70).text(k, 420, yy, { align: "right" });
    doc.setFontSize(9).setTextColor(40).text(val, R, yy, { align: "right" });
  });
  y = Math.max(y, billY + 50) + 24;

  // Tabella voci
  const lines = invoiceLinesEn(v, ym);
  doc.autoTable({
    startY: y,
    head: [["#", "Item & Description",
      { content: "Qty", styles: { halign: "right" } },
      { content: "Rate", styles: { halign: "right" } },
      { content: "Amount", styles: { halign: "right" } }]],
    body: lines.map((l, i) => [String(i + 1), l.desc, fmtNumPdf(l.qty), fmtNumPdf(l.rate), fmtNumPdf(l.amount)]),
    theme: "plain",
    styles: { font: "helvetica", fontSize: 9, cellPadding: { top: 8, bottom: 8, left: 6, right: 6 }, textColor: 40 },
    headStyles: { fillColor: t.accent, textColor: contrastText(t.accent), fontStyle: "normal", fontSize: 9 },
    columnStyles: {
      0: { cellWidth: 30, halign: "center" },
      2: { cellWidth: 60, halign: "right" },
      3: { cellWidth: 75, halign: "right" },
      4: { cellWidth: 80, halign: "right" }
    },
    didDrawCell: (d) => {
      if (d.section === "body" && d.column.index === 0 && d.row.index === lines.length - 1) {
        doc.setDrawColor(170).setLineWidth(0.6)
          .line(L, d.cell.y + d.cell.height, R, d.cell.y + d.cell.height);
      }
    },
    margin: { left: L, right: 595 - R }
  });

  // Totali
  y = doc.lastAutoTable.finalY + 24;
  const labelX = 440, valX = R - 8;
  doc.setFont("helvetica", "bold").setFontSize(9).setTextColor(30).text("Sub Total", labelX, y, { align: "right" });
  doc.setFont("helvetica", "normal").text(fmtNumPdf(total), valX, y, { align: "right" });
  y += 12;
  doc.setDrawColor(170).line(L, y, R, y);
  y += 26;
  doc.setFont("helvetica", "bold").text("Total", labelX - 10, y, { align: "right" });
  textEurRight(doc, total, valX, y);
  y += 14;
  doc.setFillColor(...t.accent2).rect(325, y, R - 325, 32, "F");
  doc.setTextColor(contrastText(t.accent2));
  doc.text("Balance Due", labelX - 10, y + 20, { align: "right" });
  textEurRight(doc, total, valX, y + 20);
  y += 90;

  // Note e coordinate bancarie (del dipendente)
  doc.setFont("helvetica", "normal").setFontSize(10).setTextColor(60).text("Notes", L, y);
  doc.setFontSize(7.5).text("Thanks for your business.", L, y += 16);
  y += 22;
  doc.setFontSize(9.5).setTextColor(50);
  [
    `Account name: ${pay.bankHolder || pay.billingName || employee.fullName}`,
    pay.bankName ? `Bank: ${pay.bankName}` : null,
    pay.iban ? `IBAN: ${formatIban(pay.iban)}` : null,
    pay.bic ? `BIC/SWIFT: ${pay.bic}` : null
  ].filter(Boolean).forEach((line) => {
    doc.splitTextToSize(line, W).forEach((t) => { doc.text(t, L, y); y += 13; });
  });

  doc.setDrawColor(170).line(L - 10, 800, R + 10, 800);
  doc.setFontSize(7).setTextColor(150).text("1", R + 10, 814, { align: "right" });
  return doc;
}

function invoiceMailBody({ employee, pay, v, monthLabel }) {
  const lines = invoiceLines(v).map((l) =>
    `- ${l.desc}: ${l.days != null ? `${fmtDays(l.days)} gg x ${fmtEur(l.rate)} = ` : ""}${fmtEur(l.amount)}`);
  const firstName = (pay.billingName || employee.fullName).split(" ")[0];
  return [
    `Gentile ${firstName},`,
    "",
    `in allegato il prospetto della fattura di ${monthLabel.toLowerCase()}, per un importo totale di ${fmtEur(v.amount)}.`,
    "",
    "Dettaglio:",
    ...lines,
    `Totale: ${fmtEur(v.amount)}`,
    "",
    `Intestata a: ${INVOICE_BILL_TO.name}, ${INVOICE_BILL_TO.lines.join(", ")}`,
    "",
    "Dati di fatturazione:",
    pay.billingName || employee.fullName,
    ...(pay.billingAddress ? pay.billingAddress.split(/\n/) : []),
    `P.IVA / C.F.: ${pay.taxId || "-"}`,
    ...(pay.iban ? [
      "",
      "Coordinate bancarie per il pagamento:",
      `Intestatario: ${pay.bankHolder || pay.billingName || employee.fullName}`,
      ...(pay.bankName ? [`Banca: ${pay.bankName}`] : []),
      `IBAN: ${formatIban(pay.iban)}`,
      ...(pay.bic ? [`BIC / SWIFT: ${pay.bic}`] : [])
    ] : []),
    "",
    "Ti chiediamo di emettere la fattura per l'importo indicato.",
    "",
    "Cordiali saluti",
    state.profile?.fullName || ""
  ].join("\r\n");
}

// Scarica il PDF della fattura del mese selezionato (importo validato se presente, altrimenti simulazione)
async function generateInvoice() {
  const ctx = state.lastPayslip;
  if (!ctx) return;
  const { employee, pay, ps } = ctx;
  const v = getValidation(state.payMonth) || {
    amount: ps.total,
    daily_rate: Math.round(ps.rate * 100) / 100,
    worked_days: ps.worked,
    details: {
      pay_type: ps.payType,
      invoice_number: ps.invoiceNo || nextInvoiceNo(state.payMonth, state.validations),
      description: ps.description || "",
      base: Math.round(ps.base * 100) / 100,
      items: ps.items.map((i) => ({ kind: i.kind, description: i.description, days: i.days, amount: i.amount }))
    }
  };
  if (!(Number(v.amount) > 0)) return setStatus(refs.payStatus, "Importo del mese pari a zero: niente da fatturare.", "error");

  setStatus(refs.payStatus, "Genero la fattura…");
  try {
    const doc = await buildInvoicePdf({ employee, pay, v, ym: state.payMonth });
    const surname = (pay.billingName || employee.fullName).trim().split(/\s+/).pop().replace(/[^\w-]/g, "");
    const fileName = `${invoiceNumberOf(v, state.payMonth).replace(/[^\w.-]+/g, "_")}_${surname}.pdf`;
    doc.save(fileName);
    setStatus(refs.payStatus, `Fattura ${fileName} scaricata (${fmtEur(v.amount)}).`, "success");
  } catch (err) {
    setStatus(refs.payStatus, `Fattura non generata: ${err.message}`, "error");
  }
}

// Email .eml con il PDF già allegato: aperta in Outlook diventa un nuovo messaggio pronto da inviare
function b64Utf8(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin);
}

function wrap76(b64) {
  return b64.replace(/.{1,76}/g, "$&\r\n").trimEnd();
}

function buildEml({ to, subject, body, fileName, pdfArrayBuffer }) {
  const bytes = new Uint8Array(pdfArrayBuffer);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  const boundary = `----=_MBI_${Date.now().toString(36)}`;
  return [
    `From: ${INVOICE_SENDER}`,
    `To: ${to}`,
    `Subject: =?UTF-8?B?${b64Utf8(subject)}?=`,
    "X-Unsent: 1",
    "MIME-Version: 1.0",
    `Content-Type: multipart/mixed; boundary="${boundary}"`,
    "",
    `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    "Content-Transfer-Encoding: base64",
    "",
    wrap76(b64Utf8(body)),
    "",
    `--${boundary}`,
    `Content-Type: application/pdf; name="${fileName}"`,
    `Content-Disposition: attachment; filename="${fileName}"`,
    "Content-Transfer-Encoding: base64",
    "",
    wrap76(btoa(bin)),
    "",
    `--${boundary}--`,
    ""
  ].join("\r\n");
}

function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

async function sendInvoice() {
  const ctx = state.lastPayslip;
  const v = ctx && getValidation(state.payMonth);
  if (!v) return setStatus(refs.payStatus, "Valida prima l'importo del mese.", "error");
  const { employee, pay } = ctx;
  const to = pay.billingEmail || employee.email;
  const monthLabel = monthName(state.payMonth);

  const missing = [
    !pay.billingName && "nome intestatario",
    !pay.billingAddress && "indirizzo",
    !pay.taxId && "P.IVA / codice fiscale",
    !pay.iban && "IBAN"
  ].filter(Boolean);
  const warn = missing.length ? `\n\nMancano nella scheda: ${missing.join(", ")}.` : "";
  if (!confirm(`Preparare la fattura di ${monthLabel} (${fmtEur(v.amount)}) per ${to}?\n\n` +
               `Scarico l'email con il PDF già allegato: aprila (doppio clic) e Outlook la apre pronta, premi Invia.${warn}`)) return;

  setStatus(refs.payStatus, "Preparo il PDF…");
  const subject = `Fattura ${monthLabel} - ${pay.billingName || employee.fullName}`;
  let fileName, emlName;
  try {
    const doc = await buildInvoicePdf({ employee, pay, v, ym: state.payMonth });
    const surname = (pay.billingName || employee.fullName).trim().split(/\s+/).pop().replace(/[^\w-]/g, "");
    fileName = `${invoiceNumberOf(v, state.payMonth).replace(/[^\w.-]+/g, "_")}_${surname}.pdf`;
    emlName = fileName.replace(/\.pdf$/, ".eml");
    const eml = buildEml({
      to, subject, fileName,
      body: invoiceMailBody({ employee, pay, v, monthLabel }),
      pdfArrayBuffer: doc.output("arraybuffer")
    });
    downloadBlob(new Blob([eml], { type: "message/rfc822" }), emlName);
  } catch (err) {
    return setStatus(refs.payStatus, `Email non generata: ${err.message}`, "error");
  }

  const { error } = await supabaseClient.from("payslip_validations")
    .update({ sent_at: new Date().toISOString(), sent_to: to })
    .eq("id", v.id);
  if (error) return setStatus(refs.payStatus, payTableError(error), "error");
  setStatus(refs.payStatus, `Email "${emlName}" scaricata (PDF ${fileName} già allegato, destinatario ${to}). Aprila con Outlook e premi Invia.`, "success");
  await loadPayItems();
}

function setStatus(node, text, kind = "") {
  if (!node) return;
  node.textContent = text || "";
  node.classList.remove("error", "success");
  if (kind) node.classList.add(kind);
}

function formatDate(value) {
  if (!value) return "";
  return new Intl.DateTimeFormat("it-IT", {
    day: "2-digit", month: "short", year: "numeric"
  }).format(new Date(value));
}

function toISODate(date) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString().slice(0, 10);
}

function escapeHtml(s) {
  return String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// =====================================================================
// COMUNICAZIONI (mailing list admin → una persona, un reparto, tutti)
// =====================================================================
const mailEl = (id) => document.getElementById(id);
const mailState = { selected: new Set(), wired: false };

function mailDeptOf(id) {
  return getPay(id).department || "Senza reparto";
}

function mailCandidates() {
  return state.employees
    .filter((e) => e.email)
    .slice()
    .sort((a, b) => (a.fullName || "").localeCompare(b.fullName || "", "it"));
}

function mailRecipients() {
  const scope = mailEl("mailScope").value;
  const all = mailCandidates();
  if (scope === "dept") return all.filter((e) => mailDeptOf(e.id) === mailEl("mailDept").value);
  if (scope === "people") return all.filter((e) => mailState.selected.has(e.id));
  return all;
}

function renderMailForm() {
  const scope = mailEl("mailScope").value;
  mailEl("mailDeptWrap").classList.toggle("hidden", scope !== "dept");
  mailEl("mailPeopleWrap").classList.toggle("hidden", scope !== "people");

  const depts = [...new Set(mailCandidates().map((e) => mailDeptOf(e.id)))].sort((a, b) => a.localeCompare(b, "it"));
  const curDept = mailEl("mailDept").value;
  mailEl("mailDept").innerHTML = depts.map((d) => {
    const n = mailCandidates().filter((e) => mailDeptOf(e.id) === d).length;
    return `<option value="${escapeHtml(d)}"${d === curDept ? " selected" : ""}>${escapeHtml(d)} (${n})</option>`;
  }).join("");

  mailEl("mailPeople").innerHTML = mailCandidates().map((e) => `
    <label class="checkbox-line mail-person">
      <input type="checkbox" data-mail-person="${e.id}"${mailState.selected.has(e.id) ? " checked" : ""} />
      <span><strong>${escapeHtml(e.fullName || e.email)}</strong>
        <small class="muted">${escapeHtml(mailDeptOf(e.id))} · ${escapeHtml(e.email)}</small></span>
    </label>`).join("");

  const rec = mailRecipients();
  mailEl("mailRecipients").innerHTML = rec.length
    ? `<strong>${rec.length} ${rec.length === 1 ? "destinatario" : "destinatari"}:</strong> ${rec.map((e) => escapeHtml(e.fullName || e.email)).join(", ")}`
    : `<span class="muted">Nessun destinatario selezionato.</span>`;
}

function wireMailing() {
  if (mailState.wired || !mailEl("mailForm")) return;
  mailState.wired = true;
  ["mailScope", "mailDept"].forEach((id) => mailEl(id).addEventListener("change", renderMailForm));
  mailEl("mailPeople").addEventListener("change", (e) => {
    const id = e.target.dataset?.mailPerson;
    if (!id) return;
    if (e.target.checked) mailState.selected.add(id); else mailState.selected.delete(id);
    renderMailForm();
  });
  mailEl("mailForm").addEventListener("submit", (e) => { e.preventDefault(); sendMailing(); });
  mailEl("mailOutlook").addEventListener("click", openMailingInOutlook);
  mailEl("setInvoiceReminders")?.addEventListener("change", saveInvoiceReminders);
  mailEl("setAdminAlert")?.addEventListener("change", () => saveAdminAlert("toggle"));
  mailEl("setAdminAlertSave")?.addEventListener("click", () => saveAdminAlert("to"));
}

function openMailing() {
  wireMailing();
  renderMailForm();
  loadMailHistory();
  loadAppSettings();
}

// Impostazioni email automatiche (tabella app_settings, solo admin)
async function loadAppSettings() {
  const box = mailEl("setInvoiceReminders");
  if (!box) return;
  const { data, error } = await supabaseClient.from("app_settings").select("value").eq("key", "invoice_reminders").maybeSingle();
  if (error) {
    box.disabled = true;
    setStatus(mailEl("settingsStatus"), `Impostazione non disponibile: esegui supabase_app_settings.sql (${error.message}).`, "error");
    return;
  }
  box.disabled = false;
  box.checked = data?.value === true;

  // Avviso nuove richieste all'HR (default: attivo, inviato al Gmail mittente)
  const alert = await supabaseClient.from("app_settings").select("value").eq("key", "admin_new_request").maybeSingle();
  const v = alert.data?.value || {};
  if (mailEl("setAdminAlert")) mailEl("setAdminAlert").checked = v.enabled !== false;
  if (mailEl("setAdminAlertTo")) mailEl("setAdminAlertTo").value = v.to || "";
}

async function saveAdminAlert(what) {
  const status = mailEl("settingsStatus");
  const box = mailEl("setAdminAlert");
  const to = mailEl("setAdminAlertTo").value.split(/[,;\s]+/).map((x) => x.trim()).filter(Boolean);
  const bad = to.filter((x) => !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x));
  if (bad.length) return setStatus(status, `Indirizzo non valido: ${bad.join(", ")}`, "error");
  const value = { enabled: box.checked, to: to.join(", ") };
  box.disabled = true;
  const { error } = await supabaseClient.from("app_settings")
    .upsert({ key: "admin_new_request", value, updated_at: new Date().toISOString(), updated_by: state.profile?.id || null });
  box.disabled = false;
  if (error) {
    if (what === "toggle") box.checked = !box.checked;
    return setStatus(status, `Non salvato: ${error.message}`, "error");
  }
  setStatus(status, !value.enabled ? "Avviso nuove richieste disattivato."
    : `Avviso nuove richieste attivo: arriva a ${value.to || "il Gmail mittente del portale"}.`, "success");
}

async function saveInvoiceReminders(e) {
  const on = e.target.checked;
  const status = mailEl("settingsStatus");
  e.target.disabled = true;
  const { error } = await supabaseClient.from("app_settings")
    .upsert({ key: "invoice_reminders", value: on, updated_at: new Date().toISOString(), updated_by: state.profile?.id || null });
  e.target.disabled = false;
  if (error) {
    e.target.checked = !on;
    return setStatus(status, `Non salvato: ${error.message}`, "error");
  }
  setStatus(status, on ? "Promemoria fatture attivati (25 del mese e sollecito il 3)." : "Promemoria fatture disattivati.", "success");
}

function mailValues() {
  const subject = mailEl("mailSubject").value.trim();
  const message = mailEl("mailBody").value.trim();
  const rec = mailRecipients();
  if (!rec.length) throw new Error("seleziona almeno un destinatario");
  if (!subject || !message) throw new Error("scrivi oggetto e messaggio");
  return { subject, message, rec };
}

async function sendMailing() {
  const status = mailEl("mailStatus");
  const btn = mailEl("mailSend");
  let v;
  try { v = mailValues(); } catch (e) { return setStatus(status, `Impossibile inviare: ${e.message}.`, "error"); }
  const who = v.rec.length === 1 ? v.rec[0].fullName : `${v.rec.length} persone`;
  if (!confirm(`Inviare "${v.subject}" a ${who}?`)) return;

  btn.disabled = true;
  setStatus(status, `Invio a ${who} in corso…`);
  try {
    const { data, error } = await supabaseClient.functions.invoke("send-notifications", {
      body: { event: "broadcast", subject: v.subject, message: v.message, employee_ids: v.rec.map((e) => e.id) }
    });
    if (error) {
      let msg = error.message;
      try { msg = (await error.context.json()).error || msg; } catch (_) { /* risposta non JSON */ }
      throw new Error(msg);
    }
    const list = data?.sent || [];
    const ok = list.filter((x) => x.status === "sent");
    const ko = list.filter((x) => x.status === "error");
    if (!ok.length && ko.length) throw new Error(ko[0].error);
    setStatus(status, ko.length
      ? `Inviata a ${ok.length} su ${list.length}. Non inviata a: ${ko.map((x) => x.to).join(", ")} (${ko[0].error}).`
      : `Email inviata a ${ok.length} ${ok.length === 1 ? "persona" : "persone"}.`, ko.length ? "error" : "success");
    if (!ko.length) { mailEl("mailSubject").value = ""; mailEl("mailBody").value = ""; }
  } catch (e) {
    const msg = /non configurato|RESEND_API_KEY|MAIL_FROM|GMAIL_/.test(e.message)
      ? "il servizio email non è ancora configurato nei Secrets della Edge Function (GMAIL_USER e GMAIL_APP_PASSWORD). Intanto puoi usare «Apri in Outlook»."
      : e.message;
    setStatus(status, `Email non inviata: ${msg}`, "error");
  } finally {
    btn.disabled = false;
    loadMailHistory();
  }
}

// Alternativa senza servizio email: nuova email nel programma di posta, destinatari in Ccn
function openMailingInOutlook() {
  const status = mailEl("mailStatus");
  let v;
  try { v = mailValues(); } catch (e) { return setStatus(status, `Impossibile aprire la mail: ${e.message}.`, "error"); }
  const first = v.rec.length === 1 ? (v.rec[0].fullName || "").split(" ")[0] : "a tutti";
  const fill = (s) => s.replaceAll("{nome}", first);
  const body = `Ciao ${first},\n\n${fill(v.message)}`;
  const me = state.profile?.email || "";
  const bcc = v.rec.map((e) => e.email).filter((m) => m !== me);
  const url = v.rec.length === 1
    ? `mailto:${encodeURIComponent(v.rec[0].email)}?subject=${encodeURIComponent(fill(v.subject))}&body=${encodeURIComponent(body)}`
    : `mailto:${encodeURIComponent(me)}?bcc=${bcc.map(encodeURIComponent).join(",")}&subject=${encodeURIComponent(fill(v.subject))}&body=${encodeURIComponent(body)}`;
  if (url.length > 1900) {
    setStatus(status, "Testo troppo lungo per aprirlo in Outlook: accorcialo o usa «Invia dal portale».", "error");
    return;
  }
  window.location.href = url;
  setStatus(status, `Email aperta nel programma di posta (${v.rec.length} ${v.rec.length === 1 ? "destinatario" : "destinatari in Ccn"}).`, "success");
}

async function loadMailHistory() {
  const body = mailEl("mailHistory");
  if (!body) return;
  const { data, error } = await supabaseClient.from("notification_log")
    .select("ref_key, subject, recipient, status, error, created_at")
    .eq("kind", "broadcast").order("created_at", { ascending: false }).limit(500);
  if (error) {
    body.innerHTML = `<tr><td colspan="4" class="muted">Storico non disponibile: ${escapeHtml(error.message)}</td></tr>`;
    return;
  }
  const groups = [];
  const byRef = {};
  (data || []).forEach((r) => {
    if (!byRef[r.ref_key]) { byRef[r.ref_key] = { ...r, rows: [] }; groups.push(byRef[r.ref_key]); }
    byRef[r.ref_key].rows.push(r);
  });
  body.innerHTML = groups.length ? groups.slice(0, 20).map((g) => {
    const sent = g.rows.filter((r) => r.status === "sent").length;
    const err = g.rows.filter((r) => r.status === "error");
    const names = g.rows.map((r) => getEmployeeByEmail(r.recipient)?.fullName || r.recipient);
    return `<tr>
      <td>${escapeHtml(new Date(g.created_at).toLocaleString("it-IT", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }))}</td>
      <td>${escapeHtml(g.subject || "")}</td>
      <td title="${escapeHtml(names.join(", "))}">${g.rows.length === 1 ? escapeHtml(names[0]) : `${g.rows.length} persone`}</td>
      <td>${err.length
        ? `<span class="badge Rejected" title="${escapeHtml(err[0].error || "")}">${sent}/${g.rows.length} inviate</span>`
        : `<span class="badge Approved">Inviata</span>`}</td>
    </tr>`;
  }).join("") : `<tr><td colspan="4" class="muted">Nessuna comunicazione inviata finora.</td></tr>`;
}

function getEmployeeByEmail(email) {
  return state.allUsers.find((u) => (u.email || "").toLowerCase() === String(email || "").toLowerCase());
}


// ---------------------------------------------------------------------
// CORREGGI SALARIO (scheda dipendente): ricalcola le fatture validate
// da un mese in poi con il compenso corretto. Le voci extra (rimborsi,
// bonus) restano invariate; ogni correzione viene registrata in
// details.corrections della fattura, con i valori precedenti.
// ---------------------------------------------------------------------
const fixPay = { rows: [], loading: false };

function fixEl(id) { return document.getElementById(id); }

function resetFixPay() {
  const panel = fixEl("fixPayPanel");
  if (!panel) return;
  panel.classList.add("hidden");
  fixEl("fixPayPreview").innerHTML = "";
  fixEl("fixPayApply").disabled = true;
  setStatus(fixEl("fixPayStatus"), "");
  fixPay.rows = [];
}

function fixPayPayType() {
  return state.payData[state.selectedEmployeeId]?.pay_type === "fixed" ? "fixed" : "daily";
}

async function openFixPay() {
  const empId = state.selectedEmployeeId;
  const pay = getPay(empId);
  fixEl("fixPayPanel").classList.remove("hidden");
  fixEl("fixPaySalary").value = pay.annualSalary ? pay.annualSalary.toFixed(2) : "";
  fixEl("fixPayRate").value = pay.dailyRate ? pay.dailyRate.toFixed(2) : "";
  const fixedPay = fixPayPayType() === "fixed";
  fixEl("fixPayMonthlyBox").classList.toggle("hidden", !fixedPay);
  fixEl("fixPayRateBox").classList.toggle("hidden", fixedPay);
  fixEl("fixPayMonthly").value = pay.annualSalary ? (pay.annualSalary / 12).toFixed(2) : "";
  setStatus(fixEl("fixPayStatus"), "Carico le fatture validate…");
  const { data, error } = await supabaseClient.from("payslip_validations")
    .select("id, month, amount, daily_rate, worked_days, bonus_amount, details, sent_at")
    .eq("employee_id", empId).order("month", { ascending: true });
  if (error) return setStatus(fixEl("fixPayStatus"), error.message, "error");
  fixPay.rows = data || [];
  setStatus(fixEl("fixPayStatus"), fixPay.rows.length ? "" : "Nessuna fattura validata per questo dipendente.");
  const first = fixPay.rows[0]?.month.slice(0, 7) || currentYm();
  if (!fixEl("fixPayFrom").value) fixEl("fixPayFrom").value = first;
  renderFixPreview();
  renderFixLog();
}

function fixPayNewValues() {
  const salary = Math.round((Number(fixEl("fixPaySalary").value) || 0) * 100) / 100;
  const rate = Math.round((salary / ANNUAL_PAID_DAYS) * 100) / 100;
  const monthly = Math.round((salary / 12) * 100) / 100;
  return { salary, rate, monthly };
}

function fixPayCompute(v, salary, rate, payType) {
  const d = v.details || {};
  const items = Array.isArray(d.items) ? d.items : [];
  const extras = items.reduce((s, i) => s + (Number(i.amount) || 0), 0) + (Number(d.ferie_amount) || 0);
  const fixed = (d.pay_type || payType) === "fixed";
  const days = Number(v.worked_days) || 0;
  const base = fixed ? Math.round((salary / 12) * 100) / 100 : Math.round(days * rate * 100) / 100;
  const amount = Math.round((base + extras) * 100) / 100;
  return { base, amount, fixed, days, diff: Math.round((amount - Number(v.amount)) * 100) / 100 };
}

function fixPayTargets() {
  const from = fixEl("fixPayFrom").value;
  return from ? fixPay.rows.filter((v) => v.month.slice(0, 7) >= from) : [];
}

function renderFixPreview() {
  const box = fixEl("fixPayPreview");
  const { salary, rate } = fixPayNewValues();
  const payType = fixPayPayType();
  const targets = fixPayTargets();
  fixEl("fixPayApply").disabled = !(salary > 0 && fixEl("fixPayFrom").value);
  if (!targets.length) {
    box.innerHTML = fixPay.rows.length ? `<p class="metric-detail">Nessuna fattura validata da questo mese: verrà aggiornato solo il compenso.</p>` : "";
    return;
  }
  let tot = 0;
  const body = targets.map((v) => {
    const c = fixPayCompute(v, salary, rate, payType);
    tot += c.diff;
    return `<tr${c.diff ? ' class="fix-changed"' : ""}>
      <td>${escapeHtml(monthName(v.month.slice(0, 7)))}</td>
      <td>${escapeHtml(v.details?.invoice_number || "")}</td>
      <td>${c.fixed ? "fisso" : c.days}</td>
      <td>${fmtEur(v.amount)}</td>
      <td>${fmtEur(c.amount)}</td>
      <td>${c.diff > 0 ? "+" : ""}${fmtEur(c.diff)}</td>
      <td>${v.sent_at ? `<span class="badge Pending">Inviata il ${formatDate(v.sent_at)}</span>` : ""}</td>
    </tr>`;
  }).join("");
  const sent = targets.filter((v) => v.sent_at && fixPayCompute(v, salary, rate, payType).diff).length;
  box.innerHTML = `<div class="table-wrap"><table class="payslip-table fix-table">
    <thead><tr><th>Mese</th><th>N.</th><th>Giorni</th><th>Importo attuale</th><th>Importo corretto</th><th>Differenza</th><th></th></tr></thead>
    <tbody>${body}</tbody>
    <tfoot><tr><td colspan="5"><strong>Differenza totale</strong></td><td><strong>${tot > 0 ? "+" : ""}${fmtEur(tot)}</strong></td><td></td></tr></tfoot>
  </table></div>${sent ? `<p class="metric-detail">${sent} fattur${sent === 1 ? "a è già stata inviata" : "e sono già state inviate"}: dopo la correzione andranno riemesse o comunicate.</p>` : ""}`;
}

async function applyFixPay() {
  const empId = state.selectedEmployeeId;
  const employee = getEmployeeById(empId);
  const old = state.payData[empId];
  if (!employee || !old) return;
  const { salary, rate, monthly } = fixPayNewValues();
  const from = fixEl("fixPayFrom").value;
  if (!(salary > 0) || !from) return;
  const payType = fixPayPayType();
  const targets = fixPayTargets().map((v) => ({ v, c: fixPayCompute(v, salary, rate, payType) })).filter((x) => x.c.diff || Number(x.v.daily_rate) !== rate);
  const tot = targets.reduce((s, x) => s + x.c.diff, 0);
  const payLabel = fixPayPayType() === "fixed" ? `${fmtEur(monthly)} al mese (${fmtEur(salary)} annui)` : `${fmtEur(salary)} annui (${fmtEur(rate)}/giorno)`;
  if (!confirm(`Correggo il compenso di ${employee.fullName} a ${payLabel} dal ${monthName(from).toLowerCase()}?\n\n` +
    `Fatture ricalcolate: ${targets.length}. Differenza totale: ${fmtEur(tot)}.\nI valori precedenti restano registrati in ogni fattura.`)) return;

  const status = fixEl("fixPayStatus");
  setStatus(status, "Applico la correzione…");
  fixEl("fixPayApply").disabled = true;

  // 0) Copia dei dati precedenti, salvata PRIMA di modificare: serve per il ripristino
  const histNow = await supabaseClient.from("employee_rate_history")
    .select("employee_id, valid_from, pay_type, daily_rate, annual_salary").eq("employee_id", empId);
  const snap = {
    at: new Date().toISOString(), by: state.profile?.id || null, from, salary, rate,
    prev_pay: { pay_type: old.pay_type || "daily", daily_rate: Number(old.daily_rate) || 0, annual_salary: Number(old.annual_salary) || 0 },
    prev_history: histNow.error ? null : histNow.data,
    invoices: targets.map(({ v }) => ({ id: v.id, month: v.month, amount: Number(v.amount), daily_rate: Number(v.daily_rate), details: v.details || {} })),
    total_diff: Math.round(tot * 100) / 100
  };
  const log = await fixLogLoad(empId);
  if (log.error) { fixEl("fixPayApply").disabled = false; return setStatus(status, `Impossibile salvare la copia per il ripristino (${log.error}). Nessuna modifica fatta.`, "error"); }
  const saved = await fixLogSave(empId, [snap, ...log.list]);
  if (saved) { fixEl("fixPayApply").disabled = false; return setStatus(status, `Impossibile salvare la copia per il ripristino (${saved}). Nessuna modifica fatta.`, "error"); }

  // 1) Compenso attuale nella scheda
  const payRow = payType === "fixed" ? { annual_salary: salary, daily_rate: rate } : { daily_rate: rate, annual_salary: salary };
  const up = await supabaseClient.from("employee_pay").update({ ...payRow, updated_at: new Date().toISOString() }).eq("employee_id", empId);
  if (up.error) { fixEl("fixPayApply").disabled = false; return setStatus(status, payTableError(up.error), "error"); }

  // 2) Storico compensi: la voce corretta vale dal mese scelto e sostituisce quelle successive
  const validFrom = `${from}-01`;
  const hist = state.rateHistory[empId] || [];
  const newRows = [];
  const contractStart = old.contract_start || "2000-01-01";
  if (!hist.length && validFrom > contractStart) newRows.push({ employee_id: empId, valid_from: contractStart,
    pay_type: old.pay_type || "daily", daily_rate: Number(old.daily_rate) || 0, annual_salary: Number(old.annual_salary) || 0 });
  newRows.push({ employee_id: empId, valid_from: validFrom, pay_type: payType, daily_rate: rate, annual_salary: salary });
  const later = hist.filter((h) => h.valid_from > validFrom).map((h) => h.valid_from);
  if (later.length) {
    const del = await supabaseClient.from("employee_rate_history").delete().eq("employee_id", empId).in("valid_from", later);
    if (del.error) return setStatus(status, `Compenso aggiornato, ma storico non corretto: ${del.error.message}`, "error");
  }
  const h = await supabaseClient.from("employee_rate_history").upsert(newRows, { onConflict: "employee_id,valid_from" });
  if (h.error) return setStatus(status, `Compenso aggiornato, ma storico non corretto: ${h.error.message}`, "error");

  // 3) Fatture validate: nuovo importo, con traccia della correzione
  const at = snap.at;
  let done = 0;
  for (const { v, c } of targets) {
    const d = { ...(v.details || {}) };
    d.corrections = [...(Array.isArray(d.corrections) ? d.corrections : []), {
      at, by: state.profile?.id || null, reason: "Correzione compenso",
      old_amount: Number(v.amount), old_daily_rate: Number(v.daily_rate), old_base: d.base ?? null,
      new_amount: c.amount, new_daily_rate: rate, new_base: c.base
    }];
    d.base = c.base;
    const res = await supabaseClient.from("payslip_validations")
      .update({ amount: c.amount, daily_rate: rate, details: d }).eq("id", v.id);
    if (res.error) return setStatus(status, `Corrette ${done} fatture su ${targets.length}, poi errore: ${res.error.message}`, "error");
    done++;
  }

  setStatus(status, `Correzione applicata: compenso aggiornato e ${done} fattur${done === 1 ? "a ricalcolata" : "e ricalcolate"} (differenza ${fmtEur(tot)}).`, "success");
  await loadRateHistory(empId);
  await refreshData();
  await openFixPay();
}

function wireFixPay() {
  const toggle = fixEl("fixPayToggle");
  if (!toggle) return;
  toggle.addEventListener("click", () => {
    if (fixEl("fixPayPanel").classList.contains("hidden")) { fixEl("fixPayFrom").value = ""; openFixPay(); }
    else resetFixPay();
  });
  fixEl("fixPayCancel").addEventListener("click", resetFixPay);
  fixEl("fixPaySalary").addEventListener("input", () => {
    const { rate } = fixPayNewValues();
    fixEl("fixPayRate").value = rate ? rate.toFixed(2) : "";
    const { monthly } = fixPayNewValues();
    fixEl("fixPayMonthly").value = monthly ? monthly.toFixed(2) : "";
    renderFixPreview();
  });
  fixEl("fixPayMonthly").addEventListener("input", () => {
    const m = Number(fixEl("fixPayMonthly").value) || 0;
    const salary = Math.round(m * 12 * 100) / 100;
    fixEl("fixPaySalary").value = salary ? salary.toFixed(2) : "";
    fixEl("fixPayRate").value = salary ? (salary / ANNUAL_PAID_DAYS).toFixed(2) : "";
    renderFixPreview();
  });
  fixEl("fixPayRate").addEventListener("input", () => {
    const r = Number(fixEl("fixPayRate").value) || 0;
    fixEl("fixPaySalary").value = r ? annualFromRate(r).toFixed(2) : "";
    fixEl("fixPayMonthly").value = r ? (annualFromRate(r) / 12).toFixed(2) : "";
    renderFixPreview();
  });
  fixEl("fixPayFrom").addEventListener("change", renderFixPreview);
  fixEl("fixPayApply").addEventListener("click", applyFixPay);
  fixEl("fixPayLog").addEventListener("click", (e) => {
    const b = e.target.closest("[data-fix-undo]");
    if (b) undoFixPay(b.dataset.fixUndo);
  });
}

// Registro correzioni (app_settings, chiave pay_fix:<id dipendente>), più recente per prima
async function fixLogLoad(empId) {
  const { data, error } = await supabaseClient.from("app_settings").select("value").eq("key", `pay_fix:${empId}`).maybeSingle();
  if (error) return { error: error.message, list: [] };
  return { list: Array.isArray(data?.value) ? data.value : [] };
}

async function fixLogSave(empId, list) {
  const { error } = await supabaseClient.from("app_settings").upsert({
    key: `pay_fix:${empId}`, value: list, updated_at: new Date().toISOString(), updated_by: state.profile?.id || null
  });
  return error ? error.message : null;
}

async function renderFixLog() {
  const box = fixEl("fixPayLog");
  if (!box) return;
  const empId = state.selectedEmployeeId;
  const { list, error } = await fixLogLoad(empId);
  if (empId !== state.selectedEmployeeId) return;
  if (error || !list.length) { box.innerHTML = ""; return; }
  const latestActive = list.find((c) => !c.undone_at);
  box.innerHTML = `<h4 class="fix-log-title">Correzioni fatte</h4><ul class="fix-log">${list.map((c) => {
    const who = getEmployeeById(c.by)?.fullName || "";
    const isFixed = c.prev_pay?.pay_type === "fixed";
    const what = (isFixed
      ? `${fmtEur((Number(c.prev_pay?.annual_salary) || 0) / 12)} → <strong>${fmtEur(c.salary / 12)}</strong> al mese dal`
      : `${fmtEur(c.prev_pay?.annual_salary)} → <strong>${fmtEur(c.salary)}</strong> annui dal`) +
      ` ${escapeHtml(monthName(c.from).toLowerCase())}, ` +
      `${c.invoices.length} fattur${c.invoices.length === 1 ? "a" : "e"} (${c.total_diff > 0 ? "+" : ""}${fmtEur(c.total_diff)})`;
    const when = `${formatDate(c.at)}${who ? ` · ${escapeHtml(who)}` : ""}`;
    const action = c.undone_at
      ? `<span class="metric-detail">Ripristinata il ${formatDate(c.undone_at)}</span>`
      : c === latestActive
        ? `<button type="button" class="ghost-button small-button" data-fix-undo="${escapeHtml(c.at)}">Ripristina dati precedenti</button>`
        : `<span class="metric-detail">Ripristina prima quelle più recenti</span>`;
    return `<li${c.undone_at ? ' class="fix-undone"' : ""}><div>${what}<br><span class="metric-detail">${when}</span></div>${action}</li>`;
  }).join("")}</ul>`;
}

async function undoFixPay(at) {
  const empId = state.selectedEmployeeId;
  const employee = getEmployeeById(empId);
  const status = fixEl("fixPayStatus");
  const { list, error } = await fixLogLoad(empId);
  if (error) return setStatus(status, error, "error");
  const c = list.find((x) => x.at === at && !x.undone_at);
  if (!c || c !== list.find((x) => !x.undone_at)) return setStatus(status, "Si può ripristinare solo la correzione attiva più recente.", "error");
  if (!confirm(`Ripristino i dati di ${employee?.fullName || "questo dipendente"} com'erano prima della correzione del ${formatDate(c.at)}?\n\n` +
    `Compenso: torna a ${c.prev_pay.pay_type === "fixed" ? `${fmtEur(c.prev_pay.annual_salary / 12)} al mese` : `${fmtEur(c.prev_pay.annual_salary)} annui`}.\nFatture: ${c.invoices.length} tornano agli importi precedenti.`)) return;

  setStatus(status, "Ripristino in corso…");
  const up = await supabaseClient.from("employee_pay").update({ ...c.prev_pay, updated_at: new Date().toISOString() }).eq("employee_id", empId);
  if (up.error) return setStatus(status, up.error.message, "error");

  if (Array.isArray(c.prev_history)) {
    const del = await supabaseClient.from("employee_rate_history").delete().eq("employee_id", empId);
    if (del.error) return setStatus(status, `Compenso ripristinato, storico no: ${del.error.message}`, "error");
    if (c.prev_history.length) {
      const ins = await supabaseClient.from("employee_rate_history").insert(c.prev_history);
      if (ins.error) return setStatus(status, `Compenso ripristinato, storico no: ${ins.error.message}`, "error");
    }
  }

  let done = 0;
  for (const inv of c.invoices) {
    const res = await supabaseClient.from("payslip_validations")
      .update({ amount: inv.amount, daily_rate: inv.daily_rate, details: inv.details }).eq("id", inv.id);
    if (res.error) return setStatus(status, `Ripristinate ${done} fatture su ${c.invoices.length}, poi errore: ${res.error.message}. Riprova.`, "error");
    done++;
  }

  const err = await fixLogSave(empId, list.map((x) => x === c ? { ...x, undone_at: new Date().toISOString(), undone_by: state.profile?.id || null } : x));
  setStatus(status, err ? `Dati ripristinati, ma registro non aggiornato: ${err}` : `Dati ripristinati: compenso e ${done} fattur${done === 1 ? "a" : "e"} come prima della correzione.`, err ? "error" : "success");
  await loadRateHistory(empId);
  await refreshData();
  await openFixPay();
}


// ---------------------------------------------------------------------
// PREVISIONE 2027-2029 (scheda dipendente): stima separata dai dati reali.
// Salvata in app_settings, chiave forecast:<id dipendente>:
// { "2027": { rate, months: { "01": { days, bonus } } }, ... }
// ---------------------------------------------------------------------
const FC_YEARS = [2027, 2028, 2029];
const fc = { year: 2027, empId: null, data: {}, loaded: false, saveTimer: null };

function fcEl(id) { return document.getElementById(id); }
function fcMm(m) { return String(m).padStart(2, "0"); }

function fcWorkable(year, m) {
  const { start, end } = monthBounds(`${year}-${fcMm(m)}`);
  return countWorkingDays(start, end);
}

function fcYearData(year, pay) {
  const fixed = pay.payType === "fixed";
  if (!fc.data[year]) {
    const prev = fc.data[year - 1]?.rate;
    fc.data[year] = { rate: prev != null ? prev : Math.round((fixed ? pay.annualSalary / 12 : pay.dailyRate) * 100) / 100, months: {} };
  }
  return fc.data[year];
}

function fcCompute(year, pay) {
  const fixed = pay.payType === "fixed";
  const yd = fcYearData(year, pay);
  const rate = Number(yd.rate) || 0;
  const rows = [];
  for (let m = 1; m <= 12; m++) {
    const md = yd.months[fcMm(m)] || {};
    const workable = fcWorkable(year, m);
    const days = md.days !== undefined && md.days !== "" && Number.isFinite(Number(md.days)) ? Number(md.days) : workable;
    const bonus = Number(md.bonus) || 0;
    const base = Math.round((fixed ? rate : days * rate) * 100) / 100;
    rows.push({ m, workable, days, daysEdited: md.days !== undefined && md.days !== "", bonus, base, total: Math.round((base + bonus) * 100) / 100 });
  }
  const sum = (k) => Math.round(rows.reduce((s, r) => s + r[k], 0) * 100) / 100;
  return { fixed, rate, rows, totWorkable: sum("workable"), totDays: sum("days"), totBase: sum("base"), totBonus: sum("bonus"), total: sum("total") };
}

async function fcLoad(empId) {
  const { data, error } = await supabaseClient.from("app_settings").select("value").eq("key", `forecast:${empId}`).maybeSingle();
  if (empId !== state.selectedEmployeeId) return false;
  fc.data = !error && data?.value && typeof data.value === "object" ? data.value : {};
  fc.empId = empId;
  fc.loaded = true;
  if (error) setStatus(fcEl("fcStatus"), `Previsione non caricata: ${error.message}`, "error");
  return true;
}

function fcSaveSoon() {
  clearTimeout(fc.saveTimer);
  const empId = fc.empId;
  const value = JSON.parse(JSON.stringify(fc.data));
  setStatus(fcEl("fcStatus"), "Salvataggio…");
  fc.saveTimer = setTimeout(async () => {
    const { error } = await supabaseClient.from("app_settings").upsert({
      key: `forecast:${empId}`, value, updated_at: new Date().toISOString(), updated_by: state.profile?.id || null
    });
    setStatus(fcEl("fcStatus"), error ? `Previsione non salvata: ${error.message}` : "Previsione salvata.", error ? "error" : "success");
  }, 700);
}

async function renderForecast(employee, pay) {
  const card = fcEl("forecastCard");
  if (!card || !employee) return;
  if (fc.empId !== employee.id || !fc.loaded) {
    fc.loaded = false;
    fcEl("fcBody").innerHTML = `<tr><td colspan="5" class="empty-state">Carico la previsione…</td></tr>`;
    if (!(await fcLoad(employee.id))) return;
  }
  fcEl("fcEmpName").textContent = employee.fullName;
  fcDraw(pay);
}

function fcDraw(pay) {
  pay = pay || getPay(fc.empId);
  const year = fc.year;
  const r = fcCompute(year, pay);
  document.querySelectorAll("#fcYears [data-fc-year]").forEach((b) =>
    b.classList.toggle("is-active", Number(b.dataset.fcYear) === year));
  fcEl("fcRateLabel").textContent = r.fixed ? `Mensile fisso ${year} (€)` : `Daily rate ${year} (€)`;
  if (document.activeElement !== fcEl("fcRate")) fcEl("fcRate").value = r.rate ? r.rate.toFixed(2) : "";
  fcEl("fcRateHint").textContent = r.fixed
    ? `Annuo: ${fmtEur(r.rate * 12)} · attuale: ${fmtEur(pay.annualSalary / 12)}/mese`
    : `Annuo: ${fmtEur(r.rate * ANNUAL_PAID_DAYS)} (× ${ANNUAL_PAID_DAYS}) · attuale: ${fmtEur(pay.dailyRate)}/giorno`;
  fcEl("fcYearLbl").textContent = year;
  fcEl("fcBody").innerHTML = r.rows.map((x) => `
    <tr data-fc-m="${fcMm(x.m)}">
      <td>${monthName(`${year}-${fcMm(x.m)}`)}</td>
      <td class="num"><input type="number" class="fc-days${x.daysEdited ? " is-edited" : ""}" min="0" max="31" step="0.5"
        value="${x.daysEdited ? x.days : ""}" placeholder="${x.workable}" ${r.fixed ? 'title="Compenso fisso: i giorni non cambiano l\'importo"' : ""} /> / ${x.workable}</td>
      <td class="num">${fmtEur(x.base)}</td>
      <td class="num"><input type="number" class="fc-bonus" min="0" step="0.01" value="${x.bonus || ""}" placeholder="0" /></td>
      <td class="num"><strong>${fmtEur(x.total)}</strong></td>
    </tr>`).join("");
  fcEl("fcTotDays").textContent = `${fmtDays(r.totDays)} / ${fmtDays(r.totWorkable)}`;
  fcEl("fcTotBase").textContent = fmtEur(r.totBase);
  fcEl("fcTotBonus").textContent = fmtEur(r.totBonus);
  fcEl("fcTot").textContent = fmtEur(r.total);

  const all = FC_YEARS.map((y) => ({ y, c: fcCompute(y, pay) }));
  const grand = all.reduce((s, x) => s + x.c.total, 0);
  fcEl("fcSummary").innerHTML = `<div class="inv-kpis">${all.map((x) => `
    <div class="metric-card${x.y === year ? " is-active" : ""}"><span class="metric-label">Previsione ${x.y}</span>
      <strong class="metric-value">${fmtEur(x.c.total)}</strong>
      <span class="metric-detail">${fmtEur(x.c.rate)}${x.c.fixed ? "/mese" : "/giorno"} · bonus ${fmtEur(x.c.totBonus)}</span></div>`).join("")}
    <div class="metric-card"><span class="metric-label">Totale 2027–2029</span><strong class="metric-value">${fmtEur(grand)}</strong>
      <span class="metric-detail">Media annua ${fmtEur(grand / FC_YEARS.length)}</span></div></div>`;
}

function wireForecast() {
  const card = fcEl("forecastCard");
  if (!card) return;
  fcEl("fcYears").addEventListener("click", (e) => {
    const b = e.target.closest("[data-fc-year]");
    if (!b) return;
    fc.year = Number(b.dataset.fcYear);
    setStatus(fcEl("fcStatus"), "");
    fcDraw();
  });
  fcEl("fcRate").addEventListener("input", () => {
    if (!fc.loaded) return;
    const yd = fcYearData(fc.year, getPay(fc.empId));
    yd.rate = Math.round((Number(fcEl("fcRate").value) || 0) * 100) / 100;
    fcDraw(); fcSaveSoon();
  });
  fcEl("fcDaysPreset").addEventListener("change", (e) => {
    const v = e.target.value;
    e.target.value = "";
    if (!v || !fc.loaded) return;
    const yd = fcYearData(fc.year, getPay(fc.empId));
    for (let m = 1; m <= 12; m++) {
      const md = (yd.months[fcMm(m)] ||= {});
      const w = fcWorkable(fc.year, m);
      if (v === "all" || v === "clear") delete md.days;
      else md.days = Math.max(w - (v === "m1" ? 1 : 2), 0);
    }
    fcDraw(); fcSaveSoon();
  });
  fcEl("fcBody").addEventListener("change", (e) => {
    const tr = e.target.closest("[data-fc-m]");
    if (!tr || !fc.loaded) return;
    const yd = fcYearData(fc.year, getPay(fc.empId));
    const md = (yd.months[tr.dataset.fcM] ||= {});
    if (e.target.classList.contains("fc-days")) {
      const raw = e.target.value.trim();
      if (raw === "") delete md.days; else md.days = Math.max(Number(raw) || 0, 0);
    } else if (e.target.classList.contains("fc-bonus")) {
      const b = Math.round((Number(e.target.value) || 0) * 100) / 100;
      if (b) md.bonus = b; else delete md.bonus;
    } else return;
    fcDraw(); fcSaveSoon();
  });
}


// =====================================================================
// BONUS FATTURATI e GIORNI EXTRA (admin)
// =====================================================================
function yearSelect(id) {
  const sel = document.getElementById(id);
  const thisYear = new Date().getFullYear();
  if (!sel.options.length) {
    sel.innerHTML = [thisYear - 1, thisYear, thisYear + 1].map((y) => `<option value="${y}" ${y === thisYear ? "selected" : ""}>${y}</option>`).join("");
  }
  return Number(sel.value) || thisYear;
}

function metricCards(list) {
  return list.map(([l, v, d]) => `<article class="metric-card"><span class="metric-label">${l}</span><strong class="metric-value">${v}</strong><span class="metric-detail">${d}</span></article>`).join("");
}

async function renderBonusView(reload) {
  const box = document.getElementById("bonusTable");
  if (!box || state.profile?.role !== "admin") return;
  const year = yearSelect("bonusYear");
  if (reload || !state.billing[year]) { box.innerHTML = `<p class="muted">Caricamento…</p>`; await loadBillingYear(year); }
  const b = state.billing[year];
  const items = b.items.filter((i) => i.kind === "Bonus");
  const months = Array.from({ length: 12 }, (_, i) => `${year}-${String(i + 1).padStart(2, "0")}`);
  const short = (ym) => new Intl.DateTimeFormat("it-IT", { month: "short" }).format(new Date(`${ym}-01T12:00:00`));
  const isValidated = (i) => b.validations.some((v) => v.employee_id === i.employee_id && v.month === i.month);
  const sum = (arr) => Math.round(arr.reduce((s, i) => s + (Number(i.amount) || 0), 0) * 100) / 100;
  const k = (v) => v ? fmtEur(v) : "–";

  const emps = state.employees.slice().sort((a, c) => a.fullName.localeCompare(c.fullName, "it"));
  const withBonus = emps.filter((e) => items.some((i) => i.employee_id === e.id));
  const total = sum(items);
  const validatedTot = sum(items.filter(isValidated));
  document.getElementById("bonusMetrics").innerHTML = metricCards([
    [`Bonus ${year}`, fmtEur(total), `${items.length} voc${items.length === 1 ? "e" : "i"}`],
    ["In fatture validate", fmtEur(validatedTot), "già fatturati"],
    ["In fatture da validare", fmtEur(total - validatedTot), "mesi non ancora validati"],
    ["Dipendenti con bonus", String(withBonus.length), `su ${emps.length}`]
  ]);

  if (!items.length) { box.innerHTML = `<p class="muted">Nessun bonus extra nelle fatture del ${year}.</p>`; return; }
  const rows = withBonus.map((e) => {
    const mine = items.filter((i) => i.employee_id === e.id);
    return `<tr><td>${escapeHtml(e.fullName)}<span class="dir-sub">${escapeHtml(getPay(e.id).department || "")}</span></td>
      ${months.map((ym) => `<td class="num">${k(sum(mine.filter((i) => i.month.slice(0, 7) === ym)))}</td>`).join("")}
      <td class="num"><strong>${fmtEur(sum(mine))}</strong></td></tr>`;
  }).join("");
  const detail = items.slice().sort((a, c) => a.month.localeCompare(c.month)).map((i) => {
    const e = getEmployeeById(i.employee_id);
    return `<tr><td>${escapeHtml(e?.fullName || "")}</td><td>${monthName(i.month.slice(0, 7))}</td>
      <td>${i.ref_month ? monthName(i.ref_month.slice(0, 7)) : "–"}</td><td>${escapeHtml(i.description || "")}</td>
      <td class="num">${fmtEur(i.amount)}</td><td>${isValidated(i) ? `<span class="badge Approved">Validato</span>` : `<span class="badge Pending">Da validare</span>`}</td></tr>`;
  }).join("");
  box.innerHTML = `
    <div class="cal-scroll"><table class="cost-table">
      <thead><tr><th>Dipendente</th>${months.map((ym) => `<th class="num">${short(ym)}</th>`).join("")}<th class="num">Totale ${year}</th></tr></thead>
      <tbody>${rows}</tbody>
      <tfoot><tr><td>Totale</td>${months.map((ym) => `<td class="num">${k(sum(items.filter((i) => i.month.slice(0, 7) === ym)))}</td>`).join("")}<td class="num">${fmtEur(total)}</td></tr></tfoot>
    </table></div>
    <h3 class="cost-sub">Dettaglio</h3>
    <div class="cal-scroll"><table class="cost-table">
      <thead><tr><th>Dipendente</th><th>Mese fattura</th><th>Mese di riferimento</th><th>Descrizione</th><th class="num">Importo</th><th>Stato</th></tr></thead>
      <tbody>${detail}</tbody></table></div>`;
}

// Giorni ordinari del mese = 228 / 12 = 19 (il compenso annuo è tariffa × 228),
// in proporzione ai giorni feriali se il contratto inizia nel mese.
function weekdaysIn(start, end) {
  if (!start || !end || end < start) return 0;
  const c = new Date(`${start}T12:00:00`), e = new Date(`${end}T12:00:00`);
  let n = 0;
  while (c <= e) { const g = c.getDay(); if (g !== 0 && g !== 6) n += 1; c.setDate(c.getDate() + 1); }
  return n;
}
function monthWeekdays(pay, ym) {
  const { start, end } = monthBounds(ym);
  const cs = pay?.contractStart;
  if (cs && cs > end) return { all: weekdaysIn(start, end), mine: 0 };
  return { all: weekdaysIn(start, end), mine: weekdaysIn(cs && cs > start ? cs : start, end) };
}
function ordinaryDays(pay, ym) {
  const w = monthWeekdays(pay, ym);
  return w.all ? Math.round((ANNUAL_PAID_DAYS / 12) * (w.mine / w.all) * 100) / 100 : 0;
}

// Giorni extra = giorni fatturati − giorni ordinari (228 l'anno, 19 al mese),
// sui mesi conteggiati (validati o con giorni lavorati inseriti a mano).
// Ferie godute e giorni oltre i lavorabili sono calcolati mese per mese.
function extraDaysFor(employee, year) {
  const pay = getPay(employee.id);
  const b = state.billing[year] || { validations: [] };
  const quota = employee.annualQuota ?? DEFAULT_QUOTA;
  let months = 0, workable = 0, worked = 0, ordinary = 0, monthsFrac = 0, overWorkable = 0, rateDays = 0, rateAmt = 0, bonus = 0;
  const items = (state.billing[year]?.items || []).filter((i) => i.employee_id === employee.id && i.kind === "Bonus");
  for (let m = 1; m <= 12; m++) {
    const ym = `${year}-${String(m).padStart(2, "0")}`;
    const d = monthDaysInfo(employee.id, pay, ym);
    if (!d.counted || d.calcWorkable === 0 && !d.workableEdited) continue;
    const wd = monthWeekdays(pay, ym);
    months += 1; workable += wd.mine; worked += d.worked;
    ordinary += ordinaryDays(pay, ym); monthsFrac += wd.all ? wd.mine / wd.all : 0;
    overWorkable += Math.max(d.worked - wd.mine, 0);
    const v = b.validations.find((x) => x.employee_id === employee.id && x.month.slice(0, 7) === ym);
    const rate = v && Number(v.daily_rate) ? Number(v.daily_rate) : payAt(employee.id, pay, ym).dailyRate;
    rateDays += d.worked; rateAmt += d.worked * rate;
    bonus += items.filter((i) => i.month.slice(0, 7) === ym).reduce((s, i) => s + (Number(i.amount) || 0), 0);
  }
  const entitled = Math.round(((quota * monthsFrac) / 12) * 100) / 100;
  ordinary = Math.round(ordinary * 100) / 100;
  const extra = Math.round((worked - ordinary) * 100) / 100;      // può essere negativo
  const unusedRaw = Math.round((extra - overWorkable) * 100) / 100; // ferie non godute (negativo = godute oltre spettanza)
  const unused = Math.max(unusedRaw, 0);
  const taken = Math.max(Math.round((entitled - unusedRaw) * 100) / 100, 0);
  const avgRate = rateDays ? rateAmt / rateDays : pay.dailyRate;
  return { pay, fixed: pay.payType === "fixed", quota, months, workable, worked, entitled, taken, unused, overWorkable,
    extra, avgRate, value: Math.round(extra * avgRate * 100) / 100, unusedValue: Math.round(unused * avgRate * 100) / 100,
    overValue: Math.round(overWorkable * avgRate * 100) / 100, excessLeave: Math.max(-unusedRaw, 0), ordinary,
    excessValue: Math.round(Math.max(-unusedRaw, 0) * avgRate * 100) / 100,
    bonus: Math.round(bonus * 100) / 100,
    grand: Math.round((Math.max(extra, 0) * avgRate + bonus) * 100) / 100 };
}

async function renderExtraDaysView(reload) {
  const box = document.getElementById("extraTable");
  if (!box || state.profile?.role !== "admin") return;
  const year = yearSelect("extraYear");
  if (reload || !state.billing[year]) {
    box.innerHTML = `<p class="muted">Caricamento…</p>`;
    await Promise.all([loadBillingYear(year), loadMonthDays()]);
  }
  const emps = state.employees.slice().sort((a, c) => a.fullName.localeCompare(c.fullName, "it"));
  const rows = emps.map((e) => ({ e, x: extraDaysFor(e, year) })).filter((r) => r.x.months > 0);
  const daily = rows.filter((r) => !r.x.fixed);
  const tot = (k) => daily.reduce((s, r) => s + r.x[k], 0);
  const totValue = daily.reduce((s, r) => s + Math.max(r.x.value, 0), 0), totDays = tot("extra"), totOver = tot("overWorkable"), totUnused = tot("unused");
  const totOverV = tot("overValue"), totUnusedV = tot("unusedValue"), totExcessV = tot("excessValue");
  const fixedBonus = rows.filter((r) => r.x.fixed).reduce((s, r) => s + r.x.bonus, 0);
  const totBonus = tot("bonus") + fixedBonus, totGrand = tot("grand") + fixedBonus;
  document.getElementById("extraMetrics").innerHTML = metricCards([
    ["Giorni oltre il monte", fmtEur(totOverV), `${fmtDays(totOver)} gg fatturati oltre i giorni feriali (lun-ven, festivi inclusi)`],
    ["Ferie non godute", fmtEur(totUnusedV), `${fmtDays(totUnused)} gg su ferie spettanti pro quota`],
    ["Bonus extra", fmtEur(totBonus), "nelle fatture validate dell'anno"],
    [`Totale extra ${year}`, fmtEur(totGrand), totExcessV ? `giorni ${fmtEur(totValue)} + bonus · al netto di ${fmtEur(totExcessV)} di ferie oltre spettanza` : `giorni ${fmtEur(totValue)} + bonus ${fmtEur(totBonus)}`]
  ]);
  if (!rows.length) { box.innerHTML = `<p class="muted">Nessun mese validato nel ${year}.</p>`; return; }
  const n = (v) => fmtDays(v);
  const pct = (v) => totGrand ? ` (${Math.round((v / totGrand) * 100)}%)` : "";
  box.innerHTML = `
    <div class="extra-split">
      <div class="extra-split-bar">
        <span class="sp-over" style="flex:${Math.max(totOverV, 0)}"></span>
        <span class="sp-unused" style="flex:${Math.max(totUnusedV, 0)}"></span>
        <span class="sp-bonus" style="flex:${Math.max(totBonus, 0)}"></span>
      </div>
      <div class="extra-split-legend">
        <span><i class="sp-over"></i>Oltre il monte ${fmtEur(totOverV)}${pct(totOverV)}</span>
        <span><i class="sp-unused"></i>Ferie non godute ${fmtEur(totUnusedV)}${pct(totUnusedV)}</span>
        <span><i class="sp-bonus"></i>Bonus ${fmtEur(totBonus)}${pct(totBonus)}</span>
      </div>
    </div>
    <div class="cal-scroll"><table class="cost-table extra-table">
      <thead>
        <tr><th rowspan="2">Dipendente</th><th class="num" rowspan="2">Mesi</th><th class="num" rowspan="2" title="228 giorni l'anno (19 al mese), pro quota">Ordinari</th><th class="num" rowspan="2">Fatturati</th>
          <th class="num" colspan="2">Oltre il monte</th><th class="num" colspan="4">Ferie</th><th class="num" rowspan="2">Bonus extra</th>
          <th class="num" rowspan="2">Tariffa media</th><th class="num" rowspan="2">Totale extra</th></tr>
        <tr><th class="num">Giorni</th><th class="num">€</th><th class="num">Spettanti</th><th class="num">Godute</th><th class="num">Non godute</th><th class="num">€</th></tr>
      </thead>
      <tbody>${rows.map(({ e, x }) => x.fixed
        ? `<tr><td>${escapeHtml(e.fullName)}</td><td class="num">${x.months}</td><td colspan="8" class="muted">Compenso fisso mensile: i giorni non cambiano l'importo fatturato.</td>
            <td class="num">${x.bonus ? fmtEur(x.bonus) : "–"}</td><td></td><td class="num"><strong>${fmtEur(x.bonus)}</strong></td></tr>`
        : `<tr${x.overWorkable > 0 ? ' class="extra-over"' : ""}><td>${escapeHtml(e.fullName)}<span class="dir-sub">quota ${n(x.quota)} gg/anno</span></td>
          <td class="num">${x.months}</td><td class="num">${n(x.ordinary)}</td><td class="num">${n(x.worked)}</td>
          <td class="num">${x.overWorkable > 0 ? `<strong>${n(x.overWorkable)}</strong>` : "–"}</td><td class="num">${x.overWorkable > 0 ? fmtEur(x.overValue) : "–"}</td>
          <td class="num">${n(x.entitled)}</td><td class="num">${n(x.taken)}${x.excessLeave > 0 ? `<span class="dir-sub">+${n(x.excessLeave)} oltre spettanza (−${fmtEur(x.excessValue)})</span>` : ""}</td>
          <td class="num">${n(x.unused)}</td><td class="num">${x.unused > 0 ? fmtEur(x.unusedValue) : "–"}</td>
          <td class="num">${x.bonus ? fmtEur(x.bonus) : "–"}</td>
          <td class="num">${fmtEur(x.avgRate)}</td>
          <td class="num"><strong>${fmtEur(x.grand)}</strong><span class="dir-sub">${x.extra < 0 ? "−" : ""}${n(Math.abs(x.extra))} gg extra</span></td></tr>`).join("")}</tbody>
      <tfoot><tr><td>Totale</td><td></td><td></td><td></td><td class="num">${n(totOver)}</td><td class="num">${fmtEur(totOverV)}</td><td></td><td></td>
        <td class="num">${n(totUnused)}</td><td class="num">${fmtEur(totUnusedV)}</td><td class="num">${fmtEur(totBonus)}</td><td></td><td class="num">${fmtEur(totGrand)}</td></tr></tfoot>
    </table></div>
    <p class="muted cost-note">Calcolo sui mesi del ${year} con fattura validata (o giorni lavorati inseriti a mano). Giorni ordinari = 228 l'anno (19 al mese, pro quota dall'inizio contratto): è la base del compenso annuo (tariffa × 228). Giorni extra = fatturati − ordinari. Di questi: oltre il monte = giorni fatturati oltre i giorni feriali del mese (lun-ven, festivi inclusi: i festivi sono giorni lavorativi dentro i 228); ferie non godute = il resto. Ferie spettanti = quota annua pro quota; godute = spettanti − non godute. Valore = giorni × tariffa media delle fatture del periodo. Totale extra = valore giorni extra + bonus extra delle fatture validate.</p>`;
}

// =====================================================================
// TABELLE IN SCHEDE (schermi stretti)
// A ogni cella viene dato come etichetta il titolo della sua colonna:
// mobile.css la mostra quando, su schermi stretti, le righe diventano
// schede. Vale per tutte le tabelle tranne il calendario e lo storico
// (che ha un layout dedicato).
// =====================================================================
(function stackTables() {
  const SKIP = ".cal-table, .history-table";

  function headerLabels(table) {
    const rows = table.tHead ? [...table.tHead.rows] : [];
    const grid = [];
    rows.forEach((tr, r) => {
      grid[r] = grid[r] || [];
      let c = 0;
      [...tr.cells].forEach((cell) => {
        while (grid[r][c] !== undefined) c++;
        const text = cell.textContent.replace(/\s+/g, " ").trim();
        for (let i = 0; i < (cell.rowSpan || 1); i++) {
          for (let j = 0; j < (cell.colSpan || 1); j++) {
            grid[r + i] = grid[r + i] || [];
            grid[r + i][c + j] = text;
          }
        }
        c += cell.colSpan || 1;
      });
    });
    const cols = Math.max(0, ...grid.map((g) => g.length));
    const labels = [];
    for (let c = 0; c < cols; c++) {
      const parts = [];
      grid.forEach((g) => { const t = g[c]; if (t && !parts.includes(t)) parts.push(t); });
      labels[c] = parts.join(" – ");
    }
    return labels;
  }

  function label(table) {
    if (table.matches(SKIP)) return;
    table.classList.add("stack");
    const labels = headerLabels(table);
    const bodies = [...table.tBodies, ...(table.tFoot ? [table.tFoot] : [])];
    bodies.forEach((body) => [...body.rows].forEach((tr) => {
      const cells = [...tr.cells];
      if (cells.length === 1 && (cells[0].colSpan || 1) > 1) {
        cells[0].classList.add("stack-full");
        return;
      }
      let c = 0;
      cells.forEach((cell, i) => {
        const l = labels[c] || "";
        if (i === 0) cell.classList.add("stack-title");
        else if (l) cell.dataset.label = l;
        else cell.classList.add("stack-nolabel");
        if (!cell.textContent.trim() && !cell.querySelector("input, select, button, textarea, img, svg")) {
          cell.classList.add("stack-empty");
        }
        c += cell.colSpan || 1;
      });
    }));
  }

  let queued = false;
  function run() {
    queued = false;
    document.querySelectorAll("table").forEach(label);
  }
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(run);
  }
  const start = () => {
    run();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();


// =====================================================================
// ANTEPRIMA FATTURA (popup): si apre scegliendo un modello o con
// "Anteprima". Mostra la prima pagina del PDF con i dati del mese
// selezionato e permette di cambiare i colori vedendo subito il risultato.
// =====================================================================
const PDFJS_URL = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
const PDFJS_WORKER_URL = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

async function loadPdfJs() {
  if (!window.pdfjsLib) await loadScript(PDFJS_URL);
  window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_URL;
  return window.pdfjsLib;
}

function invoicePreviewDialog() {
  let dlg = document.getElementById("invPreview");
  if (dlg) return dlg;
  dlg = document.createElement("dialog");
  dlg.id = "invPreview";
  dlg.className = "inv-preview";
  dlg.innerHTML = `
    <div class="inv-preview-head">
      <div class="inv-preview-title">
        <span class="metric-label">Anteprima fattura</span>
        <select id="prevTemplate" aria-label="Modello">${Object.entries(INVOICE_TEMPLATES).map(([k, t]) =>
          `<option value="${k}">${t.label}</option>`).join("")}</select>
      </div>
      <span class="inv-color-pick">
        <span>Colori</span>
        <input type="color" id="prevColorA" aria-label="Colore principale" title="Colore principale: intestazione e tabella" />
        <input type="color" id="prevColorB" aria-label="Colore secondario" title="Colore secondario: box del totale e dettagli" />
        <button type="button" class="link-button" id="prevColorReset">Ripristina</button>
      </span>
      <button type="button" class="inv-preview-close" id="prevClose" aria-label="Chiudi anteprima">✕</button>
    </div>
    <div class="inv-preview-body">
      <canvas id="prevCanvas"></canvas>
      <p class="muted inv-preview-msg" id="prevMsg"></p>
    </div>
    <div class="inv-preview-foot">
      <span class="muted">Le scelte vengono salvate e usate per le prossime fatture.</span>
      <button type="button" class="primary-button" id="prevDone">Usa questo modello</button>
    </div>`;
  document.body.appendChild(dlg);

  const close = () => dlg.close();
  dlg.addEventListener("click", (e) => { if (e.target === dlg) close(); }); // clic fuori dal riquadro
  dlg.querySelector("#prevClose").addEventListener("click", close);
  dlg.querySelector("#prevDone").addEventListener("click", close);
  dlg.querySelector("#prevTemplate").addEventListener("change", async (e) => {
    await saveMyInvoiceTemplate(e.target.value);
    const main = document.getElementById("myTemplate");
    if (main) main.value = e.target.value;
    syncMyColorInputs();
    refreshInvoicePreview();
  });
  let timer = null;
  const onColor = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      saveMyInvoiceColors(myInvoiceTemplate(), {
        a: dlg.querySelector("#prevColorA").value,
        b: dlg.querySelector("#prevColorB").value
      });
      syncMyColorInputs();
      refreshInvoicePreview();
    }, 250);
  };
  dlg.querySelector("#prevColorA").addEventListener("input", onColor);
  dlg.querySelector("#prevColorB").addEventListener("input", onColor);
  dlg.querySelector("#prevColorReset").addEventListener("click", () => {
    saveMyInvoiceColors(myInvoiceTemplate(), null);
    syncMyColorInputs();
    refreshInvoicePreview();
  });
  return dlg;
}

function openInvoicePreview() {
  const dlg = invoicePreviewDialog();
  if (!dlg.open) dlg.showModal();
  refreshInvoicePreview();
}

let invPreviewSeq = 0;
async function refreshInvoicePreview() {
  const dlg = document.getElementById("invPreview");
  if (!dlg || !dlg.open) return;
  const template = myInvoiceTemplate();
  const colors = myInvoiceColors(template);
  dlg.querySelector("#prevTemplate").value = template;
  dlg.querySelector("#prevColorA").value = colors.a;
  dlg.querySelector("#prevColorB").value = colors.b;

  const seq = ++invPreviewSeq;
  const msg = dlg.querySelector("#prevMsg");
  const canvas = dlg.querySelector("#prevCanvas");
  msg.textContent = canvas.width ? "" : "Preparazione anteprima…";
  try {
    const { me, pay, ym, v } = mySimData();
    const doc = await buildInvoicePdf({ employee: me, pay, v, ym, template, colors });
    const pdfjs = await loadPdfJs();
    const pdf = await pdfjs.getDocument({ data: new Uint8Array(doc.output("arraybuffer")) }).promise;
    const page = await pdf.getPage(1);
    if (seq !== invPreviewSeq) return; // nel frattempo è arrivata una richiesta più recente
    const box = dlg.querySelector(".inv-preview-body");
    const cssWidth = Math.min(box.clientWidth - 24, 760);
    const base = page.getViewport({ scale: 1 });
    const dpr = window.devicePixelRatio || 1;
    const vp = page.getViewport({ scale: (cssWidth / base.width) * dpr });
    const off = document.createElement("canvas");
    off.width = vp.width; off.height = vp.height;
    await page.render({ canvasContext: off.getContext("2d"), viewport: vp }).promise;
    if (seq !== invPreviewSeq) return;
    canvas.width = off.width; canvas.height = off.height;
    canvas.style.width = `${cssWidth}px`;
    canvas.getContext("2d").drawImage(off, 0, 0);
    msg.textContent = "";
  } catch (err) {
    if (seq === invPreviewSeq) msg.textContent = `Anteprima non disponibile: ${err.message}`;
  }
}
