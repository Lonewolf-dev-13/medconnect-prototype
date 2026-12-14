/* =========================================================
   MedConnect Interactive Prototype (Plain HTML/CSS/JS)
   Shared live state between Clinician App & Hospital Coordinator
   ========================================================= */

const STORAGE_KEY = 'medconnect_proto_v1';

const SAMPLE_CSV_TEXT = `Hospital,Department,Role,Title,Date,ShiftTime,Hours,PayINR,DistanceKm,CertRequired,Urgent,Notes
Sunrise Multispeciality,ICU,Doctor,Intensivist (Critical Care),2026-12-10,Night 20:00-08:00,12,18500,3.2,ACLS,true,Report to 3rd Floor ICU Nursing Station
Sahyadri Care Hospital,Emergency,Doctor,ER Duty Medical Officer,2026-12-11,Day 08:00-20:00,12,13500,4.8,MBBS,true,Casualty wing triage coverage
Deenanath Memorial,General Ward,Nurse,Senior ICU Staff Nurse,2026-12-12,Night 20:00-08:00,12,5200,5.1,GNM/BSc,false,4-bed step-down unit
Ruby Hall Annex,OT,Doctor,Anaesthesia Locum Consultant,2026-12-13,Day 08:00-16:00,8,16000,7.4,MD/DNB,false,Elective ortho list OT-2`;

function createInitialState() {
  return {
    theme: 'ice-navy',
    role: 'clinician', // 'clinician' | 'coordinator'
    showSignIn: false,
    clinicianTab: 'shifts', // 'shifts' | 'checkin' | 'wallet' | 'earnings' | 'alerts'
    shiftsSubTab: 'list', // 'list' | 'calendar'
    shiftFilter: 'all',
    coordFilter: 'all',
    selectedDate: '2026-12-09',
    calMonth: 11, // 0-indexed: 11 = December
    calYear: 2026,
    offDays: ['2026-12-15'],
    calendarSubscribed: false,
    serverUrl: 'http://187.127.190.140:4800',

    currentUserKey: 'meera',
    accounts: {
      meera: {
        name: 'Dr. Meera Kulkarni',
        shortName: 'Dr. Meera K.',
        initials: 'MK',
        phone: '9000000021',
        roleBadge: 'Doctor',
        specialty: 'Doctor · Critical Care & ICU',
        councilId: 'MC-MH-DOC-2026-0001-Q',
        registration: 'DEMO-MH-MED-10231',
        council: 'State Medical Council (DEMO) — Maharashtra',
        validUntil: '2029-12-02',
        signature: 'council-key-704b00',
        phoneBound: false,
        rating: 4.9,
        onTimePct: 98,
        shiftsCompleted: 64,
        readyBalance: 58200,
        tdsTotal: 1800,
        savedUpi: 'meera.kulkarni@okicici',
        certs: ['MBBS', 'MD/ICU', 'BLS']
      },
      kavya: {
        name: 'Nurse Kavya Deshmukh',
        shortName: 'Nurse Kavya',
        initials: 'KD',
        phone: '9000000024',
        roleBadge: 'Nurse',
        specialty: 'Registered Nurse · ICU & Trauma',
        councilId: 'MC-MH-NUR-2026-0118-K',
        registration: 'DEMO-MNC-NUR-55412',
        council: 'Maharashtra Nursing Council (DEMO)',
        validUntil: '2028-09-15',
        signature: 'council-key-319a11',
        phoneBound: true,
        rating: 4.8,
        onTimePct: 99,
        shiftsCompleted: 42,
        readyBalance: 24600,
        tdsTotal: 900,
        savedUpi: 'kavya.nurse@okaxis',
        certs: ['GNM/BSc', 'BLS']
      },
      arun: {
        name: 'Dr. Arun Joshi',
        shortName: 'Dr. Arun J.',
        initials: 'AJ',
        phone: '9000000022',
        roleBadge: 'Doctor',
        specialty: 'Doctor · General Practice & ER',
        councilId: 'MC-MH-DOC-2026-0049-A',
        registration: 'DEMO-MH-MED-20918',
        council: 'State Medical Council (DEMO) — Maharashtra',
        validUntil: '2030-04-01',
        signature: 'council-key-882c44',
        phoneBound: true,
        rating: 4.7,
        onTimePct: 96,
        shiftsCompleted: 31,
        readyBalance: 31500,
        tdsTotal: 1200,
        savedUpi: 'arunjoshi@oksbi',
        certs: ['MBBS', 'BLS', 'ACLS']
      },
      patient: {
        name: 'Anil Menon',
        shortName: 'Anil Menon',
        initials: 'AM',
        phone: '9000000031',
        roleBadge: 'Patient',
        specialty: 'Verified Patient Member · Pune',
        councilId: 'MC-MH-PAT-2026-0912-P',
        registration: 'ABHA-DEMO-8841-9021',
        council: 'ABDM Verified Care Network (DEMO)',
        validUntil: '2031-01-01',
        signature: 'abha-key-102f88',
        phoneBound: true,
        rating: 5.0,
        onTimePct: 100,
        shiftsCompleted: 4,
        readyBalance: 0,
        tdsTotal: 0,
        savedUpi: 'anil.menon@okhdfc',
        certs: []
      }
    },

    documents: [
      { id: 'doc1', name: 'NMC / State Medical Council registration', status: 'VERIFIED', expires: 'Dec 2029' },
      { id: 'doc2', name: 'MBBS / Qualifying degree certificate', status: 'VERIFIED', expires: 'Permanent' },
      { id: 'doc3', name: 'Aadhaar eKYC (token only)', status: 'VERIFIED', expires: 'Verified' },
      { id: 'doc4', name: 'PAN card (for TDS u/s 194J)', status: 'VERIFIED', expires: 'Verified' },
      { id: 'doc5', name: 'ACLS Advanced Life Support cert', status: 'MISSING', expires: 'Required for locked ICU/ER slots' }
    ],

    shifts: [
      {
        id: 'sh-101',
        hospital: 'Sunrise Multispeciality',
        department: 'ICU',
        role: 'Doctor',
        title: 'Intensivist (Critical Care Consultant)',
        date: '2026-12-09',
        shiftTime: 'Night 20:00–08:00',
        hours: 12,
        pay: 18000,
        distanceKm: 3.2,
        certRequired: 'MBBS',
        urgent: true,
        tonight: true,
        status: 'OPEN', // 'OPEN' | 'BOOKED' | 'CHECKED_IN' | 'COMPLETED'
        bookedBy: null,
        notes: 'Report to 3rd Floor ICU Nursing Desk. Scrubs provided.'
      },
      {
        id: 'sh-102',
        hospital: 'Sahyadri Care Hospital',
        department: 'Emergency',
        role: 'Doctor',
        title: 'ER Duty Medical Officer',
        date: '2026-12-10',
        shiftTime: 'Day 08:00–20:00',
        hours: 12,
        pay: 13500,
        distanceKm: 4.5,
        certRequired: 'MBBS',
        urgent: true,
        tonight: false,
        status: 'OPEN',
        bookedBy: null,
        notes: 'Casualty Wing Triage Desk. Free parking at Gate 2.'
      },
      {
        id: 'sh-103',
        hospital: 'Deenanath Memorial',
        department: 'ICU',
        role: 'Doctor',
        title: 'NICU / Trauma Senior Resident',
        date: '2026-12-11',
        shiftTime: 'Night 20:00–08:00',
        hours: 12,
        pay: 19500,
        distanceKm: 6.1,
        certRequired: 'ACLS',
        urgent: false,
        tonight: false,
        status: 'OPEN',
        bookedBy: null,
        notes: 'Requires valid ACLS certificate in Wallet.'
      },
      {
        id: 'sh-104',
        hospital: 'Ruby Hall Annex',
        department: 'General Ward',
        role: 'Nurse',
        title: 'Senior Critical Care Nurse',
        date: '2026-12-10',
        shiftTime: 'Night 20:00–08:00',
        hours: 12,
        pay: 5400,
        distanceKm: 4.9,
        certRequired: 'GNM/BSc',
        urgent: true,
        tonight: false,
        status: 'OPEN',
        bookedBy: null,
        notes: '6-bed High Dependency Unit.'
      },
      {
        id: 'sh-100',
        hospital: 'Sunrise Multispeciality',
        department: 'ICU',
        role: 'Doctor',
        title: 'ICU Junior Resident / MO',
        date: '2026-11-26',
        shiftTime: 'Night 20:00–08:00',
        hours: 12,
        pay: 18000,
        distanceKm: 3.2,
        certRequired: 'MBBS',
        urgent: true,
        tonight: false,
        status: 'COMPLETED',
        bookedBy: 'meera',
        notes: 'Completed with 5-star hospital rating.'
      }
    ],

    payouts: [
      {
        id: 'pay-1',
        label: 'Shift payout · Sunrise Multispeciality',
        date: '28 Nov, 7:20 pm',
        gross: 18000,
        tds: 1800,
        net: 16200,
        type: 'CREDIT'
      }
    ],

    alerts: [
      {
        id: 'al-1',
        type: 'URGENT',
        title: 'Urgent ICU shift near you (3.2 km)',
        body: 'Sunrise Multispeciality posted Intensivist Night shift · ₹18,000 Instant Book.',
        time: '12m ago',
        unread: true
      },
      {
        id: 'al-2',
        type: 'PAYOUT',
        title: 'Escrow payout released (+₹16,200)',
        body: 'Gross ₹18,000 minus ₹1,800 TDS (u/s 194J) is ready in your wallet.',
        time: '2d ago',
        unread: false
      }
    ]
  };
}

let state = loadState();
let csvDraftRows = [];

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    return { ...createInitialState(), ...JSON.parse(raw) };
  } catch {
    return createInitialState();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatINR(num) {
  return '₹' + Number(num || 0).toLocaleString('en-IN');
}

function currentUser() {
  return state.accounts[state.currentUserKey] || state.accounts.meera;
}

function isShiftEligible(shift, user) {
  if (user.roleBadge === 'Patient') return false;
  if (shift.role !== user.roleBadge) return false;
  if (shift.certRequired && !user.certs.includes(shift.certRequired)) return false;
  return true;
}

function getEligibilityReason(shift, user) {
  if (user.roleBadge === 'Patient') return 'Clinician registration required';
  if (shift.role !== user.roleBadge) return `Requires ${shift.role} role (you are ${user.roleBadge})`;
  if (shift.certRequired && !user.certs.includes(shift.certRequired)) {
    return `Missing ${shift.certRequired} certificate in Wallet`;
  }
  return '';
}

function showToast(msg) {
  const host = document.getElementById('toast-host');
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  host.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

function openModal(title, bodyHtml) {
  const backdrop = document.getElementById('modal-backdrop');
  const container = document.getElementById('modal-container');
  container.innerHTML = `
    <div class="modal-header">
      <h3 class="serif-title" style="font-size:18px;">${escapeHtml(title)}</h3>
      <button type="button" class="modal-close" aria-label="Close modal" onclick="closeModal()">&times;</button>
    </div>
    <div>${bodyHtml}</div>
  `;
  backdrop.classList.remove('hidden');
}

function closeModal() {
  document.getElementById('modal-backdrop').classList.add('hidden');
}

document.getElementById('modal-backdrop').addEventListener('click', (e) => {
  if (e.target.id === 'modal-backdrop') closeModal();
});

function renderLogoHtml() {
  return `
    <span class="brand-lockup">
      <span class="logo-mark" aria-hidden="true">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="#DC2626">
          <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6V3z"/>
        </svg>
      </span>
      <span class="logo-word">Med<em>Connect</em></span>
    </span>
  `;
}

function renderQrSvg(label) {
  return `
    <svg width="144" height="144" viewBox="0 0 120 120" aria-label="${escapeHtml(label)}" style="background:#fff;padding:8px;border-radius:12px;border:1px solid #cbd5e1;">
      <rect x="6" y="6" width="32" height="32" rx="4" fill="#0F172A"/>
      <rect x="12" y="12" width="20" height="20" rx="2" fill="#FFFFFF"/>
      <rect x="17" y="17" width="10" height="10" fill="#0F172A"/>
      <rect x="82" y="6" width="32" height="32" rx="4" fill="#0F172A"/>
      <rect x="88" y="12" width="20" height="20" rx="2" fill="#FFFFFF"/>
      <rect x="93" y="17" width="10" height="10" fill="#0F172A"/>
      <rect x="6" y="82" width="32" height="32" rx="4" fill="#0F172A"/>
      <rect x="12" y="88" width="20" height="20" rx="2" fill="#FFFFFF"/>
      <rect x="17" y="93" width="10" height="10" fill="#0F172A"/>
      <rect x="48" y="10" width="8" height="8" fill="#0F172A"/>
      <rect x="64" y="10" width="8" height="8" fill="#DC2626"/>
      <rect x="48" y="26" width="16" height="8" fill="#0F172A"/>
      <rect x="10" y="48" width="12" height="8" fill="#0F172A"/>
      <rect x="30" y="48" width="16" height="16" fill="#0F172A"/>
      <rect x="54" y="48" width="14" height="14" fill="#DC2626"/>
      <rect x="76" y="48" width="12" height="8" fill="#0F172A"/>
      <rect x="96" y="48" width="16" height="16" fill="#0F172A"/>
      <rect x="48" y="72" width="10" height="10" fill="#0F172A"/>
      <rect x="66" y="72" width="18" height="8" fill="#0F172A"/>
      <rect x="92" y="76" width="18" height="10" fill="#0F172A"/>
      <rect x="48" y="92" width="18" height="18" fill="#0F172A"/>
      <rect x="74" y="92" width="10" height="18" fill="#0F172A"/>
      <rect x="92" y="96" width="18" height="14" fill="#0F172A"/>
    </svg>
  `;
}

/* =========================================================
   Top Bar Sync
   ========================================================= */
function syncPreviewControls() {
  document.documentElement.setAttribute('data-theme', state.theme);

  document.querySelectorAll('.theme-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.themeTarget === state.theme);
  });
  document.querySelectorAll('.role-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.role === state.role);
  });

  const authBtn = document.getElementById('btn-auth-toggle');
  authBtn.textContent = state.showSignIn ? 'Back to App' : 'Sign-in Screen';
}

document.querySelectorAll('.theme-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    state.theme = btn.dataset.themeTarget;
    saveState();
    syncPreviewControls();
  });
});

document.querySelectorAll('.role-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    state.role = btn.dataset.role;
    state.showSignIn = false;
    saveState();
    render();
  });
});

document.getElementById('btn-auth-toggle').addEventListener('click', () => {
  state.role = 'clinician';
  state.showSignIn = !state.showSignIn;
  saveState();
  render();
});

document.getElementById('btn-reset-demo').addEventListener('click', () => {
  state = createInitialState();
  saveState();
  showToast('Demo data reset to initial state.');
  render();
});

/* =========================================================
   Main Render Router
   ========================================================= */
function render() {
  syncPreviewControls();
  const root = document.getElementById('app-root');
  if (state.role === 'coordinator') {
    root.innerHTML = renderCoordinatorView();
  } else {
    root.innerHTML = renderClinicianShell();
  }
}

/* =========================================================
   CLINICIAN MOBILE APP
   ========================================================= */
function renderClinicianShell() {
  if (state.showSignIn) {
    return `
      <div class="phone-shell">
        <div class="phone-header">
          ${renderLogoHtml()}
          <button type="button" class="btn btn-secondary btn-sm" onclick="openServerSettingsModal()" title="Server settings">⚙ Server</button>
        </div>
        <div class="phone-body">
          ${renderSignInScreen()}
        </div>
      </div>
    `;
  }

  const user = currentUser();
  const unreadCount = state.alerts.filter(a => a.unread).length;

  let bodyHtml = '';
  if (state.clinicianTab === 'shifts') bodyHtml = renderShiftsTab(user);
  else if (state.clinicianTab === 'checkin') bodyHtml = renderCheckInTab(user);
  else if (state.clinicianTab === 'wallet') bodyHtml = renderWalletTab(user);
  else if (state.clinicianTab === 'earnings') bodyHtml = renderEarningsTab(user);
  else bodyHtml = renderAlertsTab();

  return `
    <div class="phone-shell">
      <div class="phone-header">
        ${renderLogoHtml()}
        <button type="button" class="avatar-pill" onclick="openProfileSheet()" aria-label="Account and settings">
          <span class="avatar-circle">${escapeHtml(user.initials)}</span>
          <span class="avatar-meta">
            <strong>${escapeHtml(user.shortName)}</strong>
            <span>${escapeHtml(user.roleBadge)} · Verified</span>
          </span>
        </button>
      </div>

      <div class="phone-body">
        ${bodyHtml}
      </div>

      <nav class="phone-bottom-nav" aria-label="Clinician Navigation">
        ${renderNavTab('shifts', 'Shifts', '📅')}
        ${renderNavTab('checkin', 'Check-in', '⛶')}
        ${renderNavTab('wallet', 'Wallet', '🪪')}
        ${renderNavTab('earnings', 'Earnings', '₹')}
        ${renderNavTab('alerts', 'Alerts', '🔔', unreadCount)}
      </nav>
    </div>
  `;
}

function renderNavTab(id, label, icon, badge = 0) {
  const active = state.clinicianTab === id ? 'active' : '';
  const badgeHtml = badge > 0 ? `<span class="nav-badge">${badge}</span>` : '';
  return `
    <button type="button" class="nav-tab ${active}" onclick="switchClinicianTab('${id}')">
      ${badgeHtml}
      <span style="font-size:15px;line-height:1;">${icon}</span>
      <span>${label}</span>
    </button>
  `;
}

function switchClinicianTab(tab) {
  state.clinicianTab = tab;
  if (tab === 'alerts') {
    state.alerts.forEach(a => { a.unread = false; });
  }
  saveState();
  render();
}

/* ---------- Sign In Screen ---------- */
function renderSignInScreen() {
  const user = currentUser();
  return `
    <div style="padding-top:4px;">
      <div style="font-size:11px;font-weight:700;letter-spacing:0.1em;color:var(--brand-red);text-transform:uppercase;">
        VERIFIED CARE NETWORK
      </div>
      <h1 class="serif-title" style="font-size:28px;line-height:1.15;margin:8px 0 8px;">
        Your licence, shifts and pay — <em style="color:var(--brand-red);font-style:italic;">in your pocket.</em>
      </h1>
      <p style="font-size:13px;color:var(--text-secondary);margin:0 0 10px;line-height:1.45;">
        Sign in with your mobile number. Your phone becomes your council-verified ID.
      </p>
      <svg class="ecg-divider" viewBox="0 0 360 24" preserveAspectRatio="none" aria-hidden="true">
        <polyline fill="none" stroke="#DC2626" stroke-width="2"
          points="0,12 95,12 105,12 114,4 124,21 134,12 215,12 225,4 235,21 245,12 360,12"/>
      </svg>
    </div>

    <div class="card">
      <h2 class="serif-title" style="font-size:20px;margin-bottom:10px;">Sign in</h2>
      <div style="background:var(--id-card-bg);color:var(--id-card-text);padding:10px 12px;border-radius:12px;font-size:12px;margin-bottom:10px;">
        SMS (simulated) to +91 ${escapeHtml(user.phone)}: your MedConnect OTP is <strong>754622</strong>
      </div>
      <div class="field" style="margin-bottom:12px;">
        <label for="otp-input">OTP</label>
        <input id="otp-input" class="input tabular" value="754622" />
      </div>
      <div style="display:flex;gap:8px;">
        <button type="button" class="btn btn-primary" style="flex:1;" onclick="completeSignIn()">Verify &amp; sign in</button>
        <button type="button" class="btn btn-secondary" onclick="showToast('OTP resent to +91 ${escapeHtml(user.phone)}')">Change</button>
      </div>
    </div>

    <div class="card">
      <div class="section-head" style="margin-bottom:10px;">
        <h2 class="serif-title" style="font-size:19px;">Demo accounts</h2>
        <span class="muted-count">1-tap switch</span>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${Object.entries(state.accounts).map(([key, acc]) => `
          <button type="button" class="btn btn-secondary" style="justify-content:space-between;border-radius:12px;padding:10px 12px;${key === state.currentUserKey ? 'border-color:var(--accent);background:var(--accent-soft);' : ''}" onclick="selectDemoAccount('${key}')">
            <span style="font-weight:600;">${escapeHtml(acc.name)}</span>
            <span class="tabular" style="font-size:12px;color:var(--text-muted);">${escapeHtml(acc.phone)}</span>
          </button>
        `).join('')}
      </div>
    </div>
  `;
}

function selectDemoAccount(key) {
  state.currentUserKey = key;
  saveState();
  showToast(`Switched account to ${state.accounts[key].name}`);
  render();
}

function completeSignIn() {
  state.showSignIn = false;
  state.clinicianTab = 'shifts';
  saveState();
  showToast(`Signed in as ${currentUser().shortName}`);
  render();
}

function openServerSettingsModal() {
  openModal('Server Connection', `
    <div style="display:flex;flex-direction:column;gap:12px;">
      <p style="font-size:13px;color:var(--text-secondary);margin:0;">
        Point the prototype to your local MedConnect server (running <code>npm start</code>).
      </p>
      <div class="field">
        <label for="server-url-input">Server URL</label>
        <input id="server-url-input" class="input" value="${escapeHtml(state.serverUrl)}" />
      </div>
      <div style="display:flex;gap:8px;">
        <button type="button" class="btn btn-primary" style="flex:1;" onclick="testServerConnection()">Test connection</button>
        <button type="button" class="btn btn-secondary" onclick="closeModal()">Done</button>
      </div>
    </div>
  `);
}

function testServerConnection() {
  const input = document.getElementById('server-url-input');
  if (input) state.serverUrl = input.value.trim() || state.serverUrl;
  saveState();
  showToast(`Connected (demo mode) to ${state.serverUrl}`);
  closeModal();
}

function openProfileSheet() {
  const user = currentUser();
  openModal('Clinician Profile', `
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div style="display:flex;align-items:center;gap:12px;">
        <span class="avatar-circle" style="width:44px;height:44px;font-size:15px;">${escapeHtml(user.initials)}</span>
        <div>
          <div style="font-weight:700;font-size:15px;">${escapeHtml(user.name)}</div>
          <div style="font-size:12px;color:var(--text-secondary);">${escapeHtml(user.specialty)}</div>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;padding-top:6px;border-top:1px solid var(--border-card);">
        <button type="button" class="btn btn-secondary btn-full" onclick="closeModal();switchClinicianTab('wallet')">View Digital Council ID</button>
        <button type="button" class="btn btn-secondary btn-full" onclick="closeModal();openServerSettingsModal()">⚙ Server Settings</button>
        <button type="button" class="btn btn-primary btn-full" onclick="closeModal();state.showSignIn=true;saveState();render()">Switch Demo Account / Sign out</button>
      </div>
    </div>
  `);
}

/* ---------- Shifts Tab (List + Calendar) ---------- */
function renderShiftsTab(user) {
  const seg = `
    <div class="seg-toggle">
      <button type="button" class="${state.shiftsSubTab === 'list' ? 'active' : ''}" onclick="setShiftsSubTab('list')">List</button>
      <button type="button" class="${state.shiftsSubTab === 'calendar' ? 'active' : ''}" onclick="setShiftsSubTab('calendar')">Calendar</button>
    </div>
  `;

  if (state.shiftsSubTab === 'calendar') {
    return seg + renderShiftsCalendar(user);
  }

  const myShifts = state.shifts.filter(s => s.bookedBy === state.currentUserKey);
  const nextShift = myShifts.find(s => s.status === 'BOOKED' || s.status === 'CHECKED_IN');

  const openEligibleAll = state.shifts.filter(s => s.status === 'OPEN' && isShiftEligible(s, user));
  const lockedShifts = state.shifts.filter(s => s.status === 'OPEN' && !isShiftEligible(s, user));

  const filteredOpen = openEligibleAll.filter(s => {
    if (state.shiftFilter === 'urgent') return s.urgent;
    if (state.shiftFilter === 'tonight') return s.tonight;
    if (state.shiftFilter === 'near') return s.distanceKm <= 5;
    if (state.shiftFilter === 'highpay') return s.pay >= 15000;
    return true;
  });

  const nextBanner = nextShift ? `
    <div class="card" style="border-color:var(--accent);background:var(--accent-soft);">
      <div class="section-head" style="margin-bottom:6px;">
        <span class="pill pill-verified">${nextShift.status === 'CHECKED_IN' ? '● ON DUTY NOW' : 'NEXT BOOKED SHIFT'}</span>
        <span class="tabular" style="font-size:12px;font-weight:700;">${escapeHtml(nextShift.date)}</span>
      </div>
      <div style="font-weight:700;font-size:14px;">${escapeHtml(nextShift.title)}</div>
      <div class="shift-meta">${escapeHtml(nextShift.hospital)} · ${escapeHtml(nextShift.shiftTime)}</div>
      <div style="margin-top:10px;display:flex;gap:8px;">
        <button type="button" class="btn btn-primary btn-sm" style="flex:1;" onclick="switchClinicianTab('checkin')">
          ${nextShift.status === 'CHECKED_IN' ? 'Open Duty Timer' : 'Go to Check-in QR'}
        </button>
      </div>
    </div>
  ` : '';

  const filters = `
    <div class="chip-strip">
      ${renderFilterChip('all', 'All')}
      ${renderFilterChip('urgent', 'Urgent')}
      ${renderFilterChip('tonight', 'Tonight')}
      ${renderFilterChip('near', '< 5 km')}
      ${renderFilterChip('highpay', '₹15k+')}
    </div>
  `;

  return `
    ${seg}
    ${nextBanner}

    <div class="section-head">
      <h2 class="serif-title">My shifts</h2>
      <span class="muted-count">${myShifts.length} total</span>
    </div>
    ${myShifts.length ? myShifts.map(s => renderShiftCard(s, true)).join('') : `
      <div class="card" style="text-align:center;color:var(--text-muted);font-size:13px;">
        No booked shifts yet. Instant Book an open shift below!
      </div>
    `}

    <div class="section-head" style="margin-top:4px;">
      <h2 class="serif-title">Shifts for you</h2>
      <span class="muted-count">${filteredOpen.length} match</span>
    </div>
    ${filters}

    ${filteredOpen.length ? filteredOpen.map(s => renderShiftCard(s, false)).join('') : `
      <div class="card" style="text-align:center;color:var(--text-muted);font-size:13px;">
        No shifts match this filter. Try switching to <strong>All</strong>.
      </div>
    `}

    ${lockedShifts.length ? `
      <button type="button" class="card" style="width:100%;text-align:left;cursor:pointer;display:flex;align-items:center;justify-content:space-between;background:var(--bg-subtle);" onclick="openIneligibleModal()">
        <span style="font-size:13px;font-weight:600;">+ Not eligible for ${lockedShifts.length} shift${lockedShifts.length > 1 ? 's' : ''} — see why</span>
        <span style="font-size:12px;color:var(--accent);font-weight:600;">Unlock</span>
      </button>
    ` : ''}
  `;
}

function renderFilterChip(id, label) {
  return `<button type="button" class="filter-chip ${state.shiftFilter === id ? 'active' : ''}" onclick="setShiftFilter('${id}')">${label}</button>`;
}

function setShiftFilter(f) {
  state.shiftFilter = f;
  saveState();
  render();
}

function setShiftsSubTab(sub) {
  state.shiftsSubTab = sub;
  saveState();
  render();
}

function renderShiftCard(shift, isMine) {
  const hourly = Math.round(shift.pay / (shift.hours || 12));
  const statusPill = shift.status === 'COMPLETED'
    ? '<span class="pill pill-verified">COMPLETED</span>'
    : shift.status === 'CHECKED_IN'
      ? '<span class="pill pill-verified">ON DUTY</span>'
      : shift.status === 'BOOKED'
        ? '<span class="pill pill-verified">✓ BOOKED</span>'
        : '<span class="pill pill-neutral">INSTANT BOOK</span>';

  return `
    <div class="card shift-card" onclick="openShiftDetailModal('${shift.id}')">
      <div class="shift-top">
        <div class="pill-row">
          <span class="pill pill-outline">${escapeHtml(shift.role)}</span>
          ${shift.urgent ? '<span class="pill pill-urgent">URGENT</span>' : ''}
          ${statusPill}
        </div>
        <div>
          <div class="shift-pay tabular">${formatINR(shift.pay)}</div>
          <div class="shift-rate tabular">${formatINR(hourly)}/hr</div>
        </div>
      </div>
      <h3 class="shift-title">${escapeHtml(shift.title)}</h3>
      <div class="shift-meta">
        ${escapeHtml(shift.hospital)} · ${shift.distanceKm} km<br/>
        ${escapeHtml(shift.date)} · ${escapeHtml(shift.shiftTime)} · ${shift.hours}h
      </div>
      ${!isMine && shift.status === 'OPEN' ? `
        <div class="shift-actions" onclick="event.stopPropagation()">
          <span style="font-size:11px;color:var(--text-muted);">Requires: ${escapeHtml(shift.certRequired)}</span>
          <button type="button" class="btn btn-primary btn-sm" onclick="instantBookShift('${shift.id}')">Instant Book</button>
        </div>
      ` : ''}
    </div>
  `;
}

function openShiftDetailModal(shiftId) {
  const s = state.shifts.find(x => x.id === shiftId);
  if (!s) return;
  const hourly = Math.round(s.pay / (s.hours || 12));
  const isBookedByMe = s.bookedBy === state.currentUserKey;

  openModal('Shift Details', `
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div class="pill-row">
        <span class="pill pill-outline">${escapeHtml(s.department)}</span>
        ${s.urgent ? '<span class="pill pill-urgent">URGENT</span>' : ''}
        <span class="pill pill-neutral">${escapeHtml(s.status)}</span>
      </div>
      <div>
        <div style="font-size:18px;font-weight:700;">${escapeHtml(s.title)}</div>
        <div style="font-size:13px;color:var(--text-secondary);margin-top:2px;">${escapeHtml(s.hospital)} · ${s.distanceKm} km away</div>
      </div>
      <div class="card" style="background:var(--bg-subtle);padding:12px;">
        <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px;">
          <span>Shift Pay</span><strong class="tabular">${formatINR(s.pay)} (${formatINR(hourly)}/hr)</strong>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px;">
          <span>Date &amp; Timing</span><strong>${escapeHtml(s.date)} · ${escapeHtml(s.shiftTime)}</strong>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:13px;">
          <span>Eligibility</span><strong>${escapeHtml(s.certRequired)} Verified</strong>
        </div>
      </div>
      <div style="font-size:12px;color:var(--text-secondary);line-height:1.45;">
        <strong>Reporting notes:</strong> ${escapeHtml(s.notes)}
      </div>
      ${s.status === 'OPEN' ? `
        <button type="button" class="btn btn-primary btn-full" onclick="closeModal();instantBookShift('${s.id}')">
          Instant Book Shift (${formatINR(s.pay)})
        </button>
      ` : isBookedByMe && s.status === 'BOOKED' ? `
        <button type="button" class="btn btn-primary btn-full" onclick="closeModal();switchClinicianTab('checkin')">
          Go to Check-in
        </button>
      ` : ''}
    </div>
  `);
}

function instantBookShift(shiftId) {
  const s = state.shifts.find(x => x.id === shiftId);
  const user = currentUser();
  if (!s || s.status !== 'OPEN') return;
  if (!isShiftEligible(s, user)) {
    showToast(getEligibilityReason(s, user));
    return;
  }
  s.status = 'BOOKED';
  s.bookedBy = state.currentUserKey;
  state.alerts.unshift({
    id: 'al-' + Date.now(),
    type: 'BOOKED',
    title: `Instant Book confirmed: ${s.title}`,
    body: `${s.hospital} on ${s.date} (${s.shiftTime}). Show your Digital QR on arrival.`,
    time: 'Just now',
    unread: true
  });
  saveState();
  showToast(`Booked! ${s.title} added to My shifts.`);
  render();
}

function openIneligibleModal() {
  const user = currentUser();
  const locked = state.shifts.filter(s => s.status === 'OPEN' && !isShiftEligible(s, user));
  openModal('Why Some Shifts Are Locked', `
    <div style="display:flex;flex-direction:column;gap:10px;">
      ${locked.map(s => `
        <div class="card" style="background:var(--bg-subtle);padding:12px;">
          <div style="display:flex;justify-content:space-between;gap:8px;">
            <strong style="font-size:13px;">${escapeHtml(s.title)}</strong>
            <span class="tabular" style="font-weight:700;font-size:13px;">${formatINR(s.pay)}</span>
          </div>
          <div style="font-size:12px;color:var(--text-secondary);margin:2px 0 6px;">${escapeHtml(s.hospital)} · ${escapeHtml(s.date)}</div>
          <div class="pill pill-warn">${escapeHtml(getEligibilityReason(s, user))}</div>
        </div>
      `).join('')}
      <button type="button" class="btn btn-primary btn-full" onclick="closeModal();switchClinicianTab('wallet')">
        Open Wallet to Upload Missing Cert
      </button>
    </div>
  `);
}

/* ---------- Shifts Calendar (Fixed Header) ---------- */
function renderShiftsCalendar(user) {
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const firstDay = new Date(state.calYear, state.calMonth, 1);
  const startDow = (firstDay.getDay() + 6) % 7; // Monday = 0
  const daysInMonth = new Date(state.calYear, state.calMonth + 1, 0).getDate();

  let cells = '';
  for (let i = 0; i < startDow; i++) {
    cells += `<div class="cal-day muted"></div>`;
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${state.calYear}-${String(state.calMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const hasShift = state.shifts.some(s => s.date === iso && (s.bookedBy === state.currentUserKey || (s.status === 'OPEN' && isShiftEligible(s, user))));
    const isOff = state.offDays.includes(iso);
    const isSel = state.selectedDate === iso;
    cells += `
      <button type="button" class="cal-day ${isSel ? 'selected' : ''}" onclick="selectCalDay('${iso}')">
        <span>${d}</span>
        ${hasShift ? '<span class="cal-dot"></span>' : isOff ? '<span class="cal-dot off"></span>' : ''}
      </button>
    `;
  }

  const dayShifts = state.shifts.filter(s => s.date === state.selectedDate && (s.bookedBy === state.currentUserKey || (s.status === 'OPEN' && isShiftEligible(s, user))));
  const isDayOff = state.offDays.includes(state.selectedDate);

  return `
    <div class="card">
      <div class="cal-header">
        <button type="button" class="cal-nav-btn" onclick="shiftCalMonth(-1)" aria-label="Previous month">&lsaquo;</button>
        <div class="cal-month">${monthNames[state.calMonth]} <span>${state.calYear}</span></div>
        <button type="button" class="cal-nav-btn" onclick="shiftCalMonth(1)" aria-label="Next month">&rsaquo;</button>
      </div>
      <div class="cal-grid">
        <div class="cal-dow">M</div><div class="cal-dow">T</div><div class="cal-dow">W</div><div class="cal-dow">T</div><div class="cal-dow">F</div><div class="cal-dow wknd">S</div><div class="cal-dow wknd">S</div>
        ${cells}
      </div>
    </div>

    <div class="section-head">
      <div>
        <div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:var(--brand-red);text-transform:uppercase;">Selected Date</div>
        <h3 class="serif-title" style="font-size:20px;">${escapeHtml(state.selectedDate)}</h3>
      </div>
      <button type="button" class="btn btn-secondary btn-sm" onclick="toggleDayOff('${state.selectedDate}')">
        ${isDayOff ? '✓ Marked off' : 'Mark this day off'}
      </button>
    </div>

    ${isDayOff ? `
      <div class="card" style="background:var(--urgent-bg);color:var(--urgent-text);font-size:13px;font-weight:600;">
        Day marked as unavailable — you won't receive urgent alerts for this date.
      </div>
    ` : dayShifts.length ? dayShifts.map(s => renderShiftCard(s, s.bookedBy === state.currentUserKey)).join('') : `
      <div class="card" style="text-align:center;color:var(--text-muted);font-size:13px;">
        Nothing planned for this day.
      </div>
    `}

    <div class="hero-id-card">
      <div style="font-weight:700;font-size:15px;margin-bottom:4px;">Add to your phone calendar</div>
      <div style="font-size:12px;color:var(--id-card-muted);line-height:1.45;margin-bottom:12px;">
        Shifts and visits appear in Google Calendar or your phone's calendar, with a reminder 2 hours before each shift.
      </div>
      <button type="button" class="btn btn-secondary btn-full" onclick="subscribeCalendar()">
        ${state.calendarSubscribed ? '✓ Subscribed to Calendar Feed' : 'Subscribe'}
      </button>
    </div>
  `;
}

function shiftCalMonth(delta) {
  state.calMonth += delta;
  if (state.calMonth < 0) { state.calMonth = 11; state.calYear -= 1; }
  if (state.calMonth > 11) { state.calMonth = 0; state.calYear += 1; }
  saveState();
  render();
}

function selectCalDay(iso) {
  state.selectedDate = iso;
  saveState();
  render();
}

function toggleDayOff(iso) {
  if (state.offDays.includes(iso)) {
    state.offDays = state.offDays.filter(x => x !== iso);
    showToast(`${iso} marked available`);
  } else {
    state.offDays.push(iso);
    showToast(`${iso} marked off`);
  }
  saveState();
  render();
}

function subscribeCalendar() {
  state.calendarSubscribed = true;
  saveState();
  showToast('iCal feed copied & subscribed (2h shift reminders active).');
  render();
}

/* ---------- Check-in Tab ---------- */
function renderCheckInTab(user) {
  const active = state.shifts.find(s => s.bookedBy === state.currentUserKey && (s.status === 'BOOKED' || s.status === 'CHECKED_IN'));

  if (!active) {
    return `
      <h2 class="serif-title">On-site Check-in</h2>
      <div class="card" style="text-align:center;padding:24px 16px;">
        <div style="font-size:34px;margin-bottom:8px;">⛶</div>
        <div style="font-weight:700;font-size:15px;margin-bottom:4px;">No active shift to check in</div>
        <p style="font-size:13px;color:var(--text-secondary);margin:0 0 14px;">
          Instant Book a shift first. When you arrive at the hospital ward, scan the desk QR or show your Digital ID QR.
        </p>
        <button type="button" class="btn btn-primary" onclick="switchClinicianTab('shifts')">Browse Open Shifts</button>
      </div>
    `;
  }

  return `
    <div class="section-head">
      <h2 class="serif-title">On-site Check-in</h2>
      <span class="pill ${active.status === 'CHECKED_IN' ? 'pill-verified' : 'pill-neutral'}">
        ${active.status === 'CHECKED_IN' ? '● ON DUTY' : 'READY TO CHECK IN'}
      </span>
    </div>

    <div class="card">
      <div style="font-weight:700;font-size:15px;">${escapeHtml(active.title)}</div>
      <div class="shift-meta">${escapeHtml(active.hospital)} · ${escapeHtml(active.department)}<br/>${escapeHtml(active.date)} · ${escapeHtml(active.shiftTime)}</div>
    </div>

    <div class="card" style="text-align:center;">
      <div style="font-size:12px;color:var(--text-secondary);margin-bottom:10px;">
        ${active.status === 'CHECKED_IN' ? 'Verified at Nursing Station · Geo-fence matched' : 'Show this QR at the hospital desk or tap Scan Hospital QR'}
      </div>
      <div style="display:flex;justify-content:center;margin-bottom:10px;">
        ${renderQrSvg(user.councilId)}
      </div>
      <div style="font-family:var(--font-mono);font-size:11px;color:var(--text-muted);margin-bottom:14px;">
        ${escapeHtml(user.councilId)}
      </div>
      ${active.status === 'BOOKED' ? `
        <button type="button" class="btn btn-primary btn-full" onclick="clinicianCheckIn('${active.id}')">
          Simulate Scan Hospital QR &amp; Check In
        </button>
      ` : `
        <div class="pill pill-verified" style="margin-bottom:12px;">✓ Checked in · Duty timer running</div>
        <button type="button" class="btn btn-primary btn-full" onclick="clinicianCheckOut('${active.id}')">
          Complete Shift &amp; Request Escrow Release
        </button>
      `}
    </div>
  `;
}

function clinicianCheckIn(shiftId) {
  const s = state.shifts.find(x => x.id === shiftId);
  if (!s) return;
  s.status = 'CHECKED_IN';
  saveState();
  showToast(`Checked in at ${s.hospital}!`);
  render();
}

function clinicianCheckOut(shiftId) {
  const s = state.shifts.find(x => x.id === shiftId);
  if (!s) return;
  s.status = 'COMPLETED';
  const tds = Math.round(s.pay * 0.10);
  const net = s.pay - tds;
  const user = currentUser();
  user.readyBalance += net;
  user.tdsTotal += tds;
  user.shiftsCompleted += 1;
  state.payouts.unshift({
    id: 'pay-' + Date.now(),
    label: `Shift payout · ${s.hospital}`,
    date: 'Just now',
    gross: s.pay,
    tds,
    net,
    type: 'CREDIT'
  });
  state.alerts.unshift({
    id: 'al-' + Date.now(),
    type: 'PAYOUT',
    title: `Shift completed (+${formatINR(net)} credited)`,
    body: `${s.title} verified. TDS ${formatINR(tds)} u/s 194J deducted.`,
    time: 'Just now',
    unread: true
  });
  saveState();
  showToast(`Shift completed! ${formatINR(net)} credited to Earnings.`);
  render();
}

/* ---------- Wallet Tab ---------- */
function renderWalletTab(user) {
  return `
    <div class="hero-id-card">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;">
        <span class="hero-eyebrow">Digital Council ID</span>
        <span class="pill pill-verified">ACTIVE</span>
      </div>
      <div class="hero-id-name">${escapeHtml(user.name)}</div>
      <div class="kv-table">
        <span class="kv-label">Unique ID</span><span class="kv-val">${escapeHtml(user.councilId)}</span>
        <span class="kv-label">Role</span><span class="kv-val">${escapeHtml(user.specialty)}</span>
        <span class="kv-label">Registration</span><span class="kv-val">${escapeHtml(user.registration)}</span>
        <span class="kv-label">Council</span><span class="kv-val">${escapeHtml(user.council)}</span>
        <span class="kv-label">Valid until</span><span class="kv-val tabular">${escapeHtml(user.validUntil)}</span>
        <span class="kv-label">Signature</span><span class="kv-val">✓ Valid (${escapeHtml(user.signature)})</span>
      </div>
      <div style="margin-top:14px;display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:11px;color:var(--id-card-muted);">Cryptographically signed</span>
        <button type="button" class="btn btn-sm" style="background:rgba(255,255,255,0.16);color:#fff;" onclick="openVerifyQrModal()">
          Show Verify QR ↻
        </button>
      </div>
    </div>

    <div class="card">
      <h3 style="font-size:15px;font-weight:700;margin:0 0 6px;">This phone</h3>
      <p style="font-size:12px;color:var(--text-secondary);margin:0 0 12px;line-height:1.45;">
        ${user.phoneBound
          ? '✓ Device signing key is active on this phone. Hospitals can verify your QR offline.'
          : 'Your ID is not bound to a real phone yet. Binding creates a signing key on this device.'}
      </p>
      <button type="button" class="btn ${user.phoneBound ? 'btn-secondary' : 'btn-primary'} btn-full" onclick="togglePhoneBind()">
        ${user.phoneBound ? '✓ Bound to this device' : 'Bind this phone to my ID'}
      </button>
    </div>

    <div class="card">
      <div class="section-head" style="margin-bottom:10px;">
        <h3 style="font-size:15px;font-weight:700;margin:0;">Documents &amp; Certs</h3>
        <button type="button" class="btn btn-ghost btn-sm" onclick="verifyAclsDoc()">+ Upload / Renew</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px;">
        ${state.documents.map(doc => `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding-bottom:8px;border-bottom:1px solid var(--border-card);">
            <div>
              <div style="font-size:13px;font-weight:600;">${escapeHtml(doc.name)}</div>
              <div style="font-size:11px;color:var(--text-muted);">${escapeHtml(doc.expires)}</div>
            </div>
            ${doc.status === 'VERIFIED'
              ? '<span class="pill pill-verified">VERIFIED</span>'
              : `<button type="button" class="btn btn-primary btn-sm" onclick="verifyAclsDoc()">Verify Now</button>`}
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function openVerifyQrModal() {
  const user = currentUser();
  openModal('Council Verification QR', `
    <div style="text-align:center;display:flex;flex-direction:column;align-items:center;gap:10px;">
      ${renderQrSvg(user.councilId)}
      <div style="font-weight:700;font-size:15px;">${escapeHtml(user.name)}</div>
      <div style="font-family:var(--font-mono);font-size:12px;color:var(--text-secondary);">${escapeHtml(user.councilId)}</div>
      <span class="pill pill-verified">✓ Cryptographic signature valid</span>
    </div>
  `);
}

function togglePhoneBind() {
  const user = currentUser();
  user.phoneBound = !user.phoneBound;
  saveState();
  showToast(user.phoneBound ? 'Device key generated & bound to your Council ID.' : 'Device binding removed.');
  render();
}

function verifyAclsDoc() {
  const doc = state.documents.find(d => d.id === 'doc5');
  if (doc) {
    doc.status = 'VERIFIED';
    doc.expires = 'Valid until Dec 2028';
  }
  const user = currentUser();
  if (!user.certs.includes('ACLS')) user.certs.push('ACLS');
  saveState();
  showToast('ACLS Certificate verified! Previously locked ICU/ER shifts are now unlocked.');
  render();
}

/* ---------- Earnings Tab ---------- */
function renderEarningsTab(user) {
  const inEscrow = state.shifts
    .filter(s => s.bookedBy === state.currentUserKey && (s.status === 'BOOKED' || s.status === 'CHECKED_IN'))
    .reduce((sum, s) => sum + s.pay, 0);

  const completedWork = state.shifts.filter(s => s.bookedBy === state.currentUserKey && s.status === 'COMPLETED');

  return `
    <div class="escrow-card">
      <div style="font-size:12px;opacity:0.85;">Ready to withdraw (Escrow cleared)</div>
      <div class="escrow-amount tabular">${formatINR(user.readyBalance)}</div>
      <div style="font-size:12px;opacity:0.85;">
        ★ ${user.rating} · ${user.onTimePct}% on time · ${user.shiftsCompleted} shifts · TDS ${formatINR(user.tdsTotal)}
      </div>
      ${inEscrow > 0 ? `
        <div style="margin-top:10px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.16);font-size:12px;display:flex;justify-content:space-between;">
          <span>Pending in Escrow (Booked/On-duty)</span>
          <strong class="tabular">${formatINR(inEscrow)}</strong>
        </div>
      ` : ''}
    </div>

    <div class="card">
      <h3 style="font-size:15px;font-weight:700;margin:0 0 10px;">Transfer to bank / UPI</h3>
      <div class="chip-strip" style="margin-bottom:10px;">
        <button type="button" class="filter-chip" onclick="fillWithdraw(10000)">+ ₹10,000</button>
        <button type="button" class="filter-chip" onclick="fillWithdraw(25000)">+ ₹25,000</button>
        <button type="button" class="filter-chip" onclick="fillWithdraw(${user.readyBalance})">Max (${formatINR(user.readyBalance)})</button>
      </div>
      <div class="field" style="margin-bottom:10px;">
        <label for="withdraw-amt">Amount (₹)</label>
        <input id="withdraw-amt" type="number" class="input tabular" placeholder="10000" />
      </div>
      <div class="field" style="margin-bottom:12px;">
        <label for="withdraw-upi">Verified UPI ID or account</label>
        <input id="withdraw-upi" class="input" value="${escapeHtml(user.savedUpi)}" />
      </div>
      <button type="button" class="btn btn-primary btn-full" onclick="executeUpiTransfer()">
        Instant Transfer via UPI (₹0 fee)
      </button>
    </div>

    <div class="section-head">
      <h2 class="serif-title">Payouts</h2>
      <button type="button" class="btn btn-ghost btn-sm" onclick="openTdsSummaryModal()">TDS 194J Summary</button>
    </div>
    ${state.payouts.map(p => `
      <div class="card" style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
        <div>
          <div style="font-weight:700;font-size:14px;">${escapeHtml(p.label)}</div>
          <div style="font-size:12px;color:var(--text-secondary);margin-top:2px;">
            ${escapeHtml(p.date)}${p.type === 'CREDIT' ? ` · gross ${formatINR(p.gross)} · TDS ${formatINR(p.tds)} u/s 194J` : ' · Instant UPI'}
          </div>
        </div>
        <div class="tabular" style="font-weight:700;font-size:14px;color:${p.type === 'CREDIT' ? 'var(--verified-text)' : 'var(--text-primary)'};">
          ${p.type === 'CREDIT' ? '+' : '-'}${formatINR(p.net)}
        </div>
      </div>
    `).join('')}

    <div class="section-head">
      <h2 class="serif-title">Work</h2>
      <span class="muted-count">${completedWork.length} shifts</span>
    </div>
    ${completedWork.map(w => `
      <div class="card">
        <div style="font-weight:700;font-size:14px;">${escapeHtml(w.title)}</div>
        <div style="font-size:12px;color:var(--text-secondary);margin-top:2px;">
          ${escapeHtml(w.hospital)} · ${escapeHtml(w.date)} · ★★★★★
        </div>
      </div>
    `).join('')}
  `;
}

function fillWithdraw(amt) {
  const el = document.getElementById('withdraw-amt');
  if (el) el.value = amt;
}

function executeUpiTransfer() {
  const user = currentUser();
  const amt = Number(document.getElementById('withdraw-amt')?.value || 0);
  const upi = document.getElementById('withdraw-upi')?.value.trim();
  if (!amt || amt <= 0) {
    showToast('Enter a valid withdrawal amount.');
    return;
  }
  if (amt > user.readyBalance) {
    showToast('Amount exceeds available escrow balance.');
    return;
  }
  if (!upi) {
    showToast('Enter a UPI ID or bank account.');
    return;
  }
  user.readyBalance -= amt;
  state.payouts.unshift({
    id: 'wd-' + Date.now(),
    label: `UPI transfer to ${upi}`,
    date: 'Just now',
    gross: amt,
    tds: 0,
    net: amt,
    type: 'DEBIT'
  });
  saveState();
  showToast(`${formatINR(amt)} sent via Instant UPI to ${upi}!`);
  render();
}

function openTdsSummaryModal() {
  const user = currentUser();
  openModal('Form 16A / TDS 194J Summary', `
    <div style="display:flex;flex-direction:column;gap:10px;font-size:13px;">
      <div class="card" style="background:var(--bg-subtle);">
        <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
          <span>Clinician</span><strong>${escapeHtml(user.name)}</strong>
        </div>
        <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
          <span>Section</span><strong>194J (10% Professional Services)</strong>
        </div>
        <div style="display:flex;justify-content:space-between;">
          <span>FY 2026–27 TDS Deducted</span><strong class="tabular">${formatINR(user.tdsTotal)}</strong>
        </div>
      </div>
      <p style="font-size:12px;color:var(--text-secondary);margin:0;">
        Quarterly Form 16A certificates are auto-generated for every hospital payout.
      </p>
      <button type="button" class="btn btn-primary btn-full" onclick="closeModal();showToast('TDS 194J statement downloaded (demo PDF).')">Download Statement</button>
    </div>
  `);
}

/* ---------- Alerts Tab ---------- */
function renderAlertsTab() {
  return `
    <div class="section-head">
      <h2 class="serif-title">Alerts</h2>
      ${state.alerts.length ? `<button type="button" class="btn btn-ghost btn-sm" onclick="clearAlerts()">Clear all</button>` : ''}
    </div>
    ${state.alerts.length ? state.alerts.map(a => `
      <div class="card">
        <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:4px;">
          <span class="pill ${a.type === 'URGENT' ? 'pill-urgent' : a.type === 'PAYOUT' ? 'pill-verified' : 'pill-neutral'}">${escapeHtml(a.type)}</span>
          <span style="font-size:11px;color:var(--text-muted);">${escapeHtml(a.time)}</span>
        </div>
        <div style="font-weight:700;font-size:14px;">${escapeHtml(a.title)}</div>
        <div style="font-size:12px;color:var(--text-secondary);margin-top:3px;line-height:1.4;">${escapeHtml(a.body)}</div>
      </div>
    `).join('') : `
      <div class="card" style="text-align:center;padding:28px 16px;">
        <div style="font-size:30px;margin-bottom:8px;">🔔</div>
        <div style="font-weight:700;font-size:15px;margin-bottom:4px;">You're all caught up</div>
        <p style="font-size:13px;color:var(--text-secondary);margin:0 0 14px;">
          Urgent shift matches, 2-hour duty reminders, and escrow payout alerts will appear here.
        </p>
        <button type="button" class="btn btn-primary" onclick="switchClinicianTab('shifts')">Browse Open Shifts</button>
      </div>
    `}
  `;
}

function clearAlerts() {
  state.alerts = [];
  saveState();
  render();
}

/* =========================================================
   HOSPITAL COORDINATOR PORTAL (Desktop/Tablet Dashboard)
   ========================================================= */
function renderCoordinatorView() {
  const openCount = state.shifts.filter(s => s.status === 'OPEN').length;
  const urgentCount = state.shifts.filter(s => s.status === 'OPEN' && s.urgent).length;
  const bookedCount = state.shifts.filter(s => s.status === 'BOOKED' || s.status === 'CHECKED_IN').length;
  const completedCount = state.shifts.filter(s => s.status === 'COMPLETED').length;

  const filtered = state.shifts.filter(s => {
    if (state.coordFilter === 'open') return s.status === 'OPEN';
    if (state.coordFilter === 'urgent') return s.status === 'OPEN' && s.urgent;
    if (state.coordFilter === 'booked') return s.status === 'BOOKED' || s.status === 'CHECKED_IN';
    if (state.coordFilter === 'completed') return s.status === 'COMPLETED';
    return true;
  });

  return `
    <section class="coord-shell">
      <div class="coord-topbar">
        <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
          ${renderLogoHtml()}
          <span class="pill pill-neutral">Coordinator Desk · Sunrise Multispeciality</span>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" onclick="openBulkCsvModal()">⬆ Upload Roster CSV</button>
          <button type="button" class="btn btn-primary" onclick="openPostSlotModal()">+ Post Shift Slot</button>
        </div>
      </div>

      <div class="coord-body">
        <div class="kpi-grid">
          <div class="kpi-card">
            <div class="kpi-label">Open Slots</div>
            <div class="kpi-val tabular">${openCount}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Urgent Unfilled</div>
            <div class="kpi-val tabular" style="color:var(--urgent-text);">${urgentCount}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Instant Booked / On-Duty</div>
            <div class="kpi-val tabular" style="color:var(--accent);">${bookedCount}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Completed &amp; Paid</div>
            <div class="kpi-val tabular" style="color:var(--verified-text);">${completedCount}</div>
          </div>
        </div>

        <div class="coord-toolbar">
          <div class="chip-strip">
            ${renderCoordFilter('all', 'All Slots')}
            ${renderCoordFilter('open', 'Open')}
            ${renderCoordFilter('urgent', 'Urgent')}
            ${renderCoordFilter('booked', 'Booked / On-Duty')}
            ${renderCoordFilter('completed', 'Completed')}
          </div>
          <span style="font-size:12px;color:var(--text-muted);">
            Booking mode: <strong>Instant Book</strong> (Council-verified clinicians only)
          </span>
        </div>

        <div class="slot-grid">
          ${filtered.map(s => renderCoordinatorSlotCard(s)).join('')}
        </div>
      </div>
    </section>
  `;
}

function renderCoordFilter(id, label) {
  return `<button type="button" class="filter-chip ${state.coordFilter === id ? 'active' : ''}" onclick="setCoordFilter('${id}')">${label}</button>`;
}

function setCoordFilter(f) {
  state.coordFilter = f;
  saveState();
  render();
}

function renderCoordinatorSlotCard(s) {
  const assignee = s.bookedBy ? state.accounts[s.bookedBy] : null;
  const statusPill = s.status === 'OPEN'
    ? '<span class="pill pill-neutral">OPEN · INSTANT BOOK</span>'
    : s.status === 'BOOKED'
      ? '<span class="pill pill-verified">BOOKED · AWAITING CHECK-IN</span>'
      : s.status === 'CHECKED_IN'
        ? '<span class="pill pill-verified">● CHECKED IN / ON DUTY</span>'
        : '<span class="pill pill-verified">COMPLETED · ESCROW PAID</span>';

  return `
    <div class="card coord-slot-card">
      <div>
        <div class="shift-top">
          <div class="pill-row">
            <span class="pill pill-outline">${escapeHtml(s.role)} · ${escapeHtml(s.department)}</span>
            ${s.urgent ? '<span class="pill pill-urgent">URGENT</span>' : ''}
            ${statusPill}
          </div>
          <div class="shift-pay tabular">${formatINR(s.pay)}</div>
        </div>
        <h3 class="shift-title">${escapeHtml(s.title)}</h3>
        <div class="shift-meta">
          ${escapeHtml(s.hospital)} · ${escapeHtml(s.date)} · ${escapeHtml(s.shiftTime)} (${s.hours}h)<br/>
          Requires: <strong>${escapeHtml(s.certRequired)}</strong> · ${escapeHtml(s.notes)}
        </div>
      </div>

      ${assignee ? `
        <div class="assigned-box">
          <div>
            <div style="font-weight:700;font-size:13px;">${escapeHtml(assignee.name)}</div>
            <div style="font-size:11px;color:var(--text-secondary);">
              ${escapeHtml(assignee.councilId)} · ★ ${assignee.rating} · ${assignee.onTimePct}% on time
            </div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${s.status === 'BOOKED' ? `
              <button type="button" class="btn btn-primary btn-sm" onclick="coordVerifyCheckIn('${s.id}')">Verify QR Check-in</button>
            ` : s.status === 'CHECKED_IN' ? `
              <button type="button" class="btn btn-primary btn-sm" onclick="clinicianCheckOut('${s.id}')">Sign Off &amp; Release Escrow</button>
            ` : '<span class="pill pill-verified">★★★★★ Paid</span>'}
          </div>
        </div>
      ` : `
        <div style="display:flex;justify-content:space-between;align-items:center;padding-top:8px;border-top:1px solid var(--border-card);">
          <span style="font-size:12px;color:var(--text-muted);">Live in Clinician feed</span>
          <button type="button" class="btn btn-secondary btn-sm" onclick="deleteSlot('${s.id}')">Remove Slot</button>
        </div>
      `}
    </div>
  `;
}

function coordVerifyCheckIn(shiftId) {
  const s = state.shifts.find(x => x.id === shiftId);
  if (!s) return;
  s.status = 'CHECKED_IN';
  saveState();
  showToast('Clinician Digital Council QR verified! Shift marked On Duty.');
  render();
}

function deleteSlot(shiftId) {
  state.shifts = state.shifts.filter(s => s.id !== shiftId);
  saveState();
  showToast('Shift slot removed.');
  render();
}

/* ---------- Coordinator: Post Single Shift Slot ---------- */
function openPostSlotModal() {
  openModal('Post Available Shift Slot', `
    <form onsubmit="submitNewSlot(event)" style="display:flex;flex-direction:column;gap:11px;">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <div class="field">
          <label for="slot-hospital">Hospital</label>
          <input id="slot-hospital" class="input" value="Sunrise Multispeciality" required />
        </div>
        <div class="field">
          <label for="slot-dept">Department</label>
          <select id="slot-dept" class="select">
            <option>ICU</option>
            <option>Emergency</option>
            <option>General Ward</option>
            <option>OT</option>
            <option>NICU</option>
          </select>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <div class="field">
          <label for="slot-role">Role</label>
          <select id="slot-role" class="select">
            <option value="Doctor">Doctor</option>
            <option value="Nurse">Nurse</option>
          </select>
        </div>
        <div class="field">
          <label for="slot-cert">Required Credential</label>
          <select id="slot-cert" class="select">
            <option value="MBBS">MBBS</option>
            <option value="ACLS">ACLS</option>
            <option value="MD/ICU">MD/ICU</option>
            <option value="GNM/BSc">GNM/BSc</option>
          </select>
        </div>
      </div>

      <div class="field">
        <label for="slot-title">Shift Title</label>
        <input id="slot-title" class="input" value="ICU Critical Care Specialist" required />
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;">
        <div class="field">
          <label for="slot-date">Date</label>
          <input id="slot-date" type="date" class="input" value="2026-12-09" required />
        </div>
        <div class="field">
          <label for="slot-time">Shift Window</label>
          <select id="slot-time" class="select">
            <option value="Night 20:00–08:00">Night 20–8 (12h)</option>
            <option value="Day 08:00–20:00">Day 08–20 (12h)</option>
            <option value="Evening 14:00–22:00">Evening 14–22 (8h)</option>
          </select>
        </div>
        <div class="field">
          <label for="slot-pay">Pay (₹)</label>
          <input id="slot-pay" type="number" class="input tabular" value="17500" required />
        </div>
      </div>

      <div class="field">
        <label for="slot-notes">Reporting Notes</label>
        <input id="slot-notes" class="input" value="Report to ICU Nursing Station, 3rd Floor." />
      </div>

      <label style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;cursor:pointer;">
        <input id="slot-urgent" type="checkbox" checked />
        Mark as URGENT (sends instant push alert to matching clinicians)
      </label>

      <button type="submit" class="btn btn-primary btn-full">Publish Slot to Live Marketplace</button>
    </form>
  `);
}

function submitNewSlot(e) {
  e.preventDefault();
  const title = document.getElementById('slot-title').value.trim();
  const hospital = document.getElementById('slot-hospital').value.trim();
  const department = document.getElementById('slot-dept').value;
  const role = document.getElementById('slot-role').value;
  const certRequired = document.getElementById('slot-cert').value;
  const date = document.getElementById('slot-date').value;
  const shiftTime = document.getElementById('slot-time').value;
  const pay = Number(document.getElementById('slot-pay').value || 15000);
  const notes = document.getElementById('slot-notes').value.trim();
  const urgent = document.getElementById('slot-urgent').checked;

  const newShift = {
    id: 'sh-' + Date.now(),
    hospital,
    department,
    role,
    title,
    date,
    shiftTime,
    hours: shiftTime.includes('14:00') ? 8 : 12,
    pay,
    distanceKm: 3.2,
    certRequired,
    urgent,
    tonight: date === '2026-12-09',
    status: 'OPEN',
    bookedBy: null,
    notes
  };

  state.shifts.unshift(newShift);
  if (urgent) {
    state.alerts.unshift({
      id: 'al-' + Date.now(),
      type: 'URGENT',
      title: `New urgent ${role} slot: ${title}`,
      body: `${hospital} · ${date} · ${formatINR(pay)} Instant Book.`,
      time: 'Just now',
      unread: true
    });
  }
  saveState();
  closeModal();
  showToast(`Published "${title}"! Switch to Clinician App to Instant Book it.`);
  render();
}

/* ---------- Coordinator: Bulk Roster CSV Upload ---------- */
function openBulkCsvModal() {
  csvDraftRows = [];
  openModal('Upload Shift Roster (CSV)', `
    <div style="display:flex;flex-direction:column;gap:12px;">
      <p style="font-size:13px;color:var(--text-secondary);margin:0;">
        Upload a hospital roster <code>.csv</code> file (matching <code>sample-roster.csv</code>) or load our sample dummy roster in 1 click to preview &amp; publish multiple doctor/nurse slots at once.
      </p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <input id="csv-file-input" type="file" accept=".csv" class="input" style="flex:1;" onchange="handleCsvFileUpload(event)" />
        <button type="button" class="btn btn-secondary" onclick="loadSampleCsvIntoPreview()">Load Sample Roster</button>
      </div>
      <div id="csv-preview-box" style="font-size:12px;color:var(--text-muted);">
        No CSV loaded yet.
      </div>
    </div>
  `);
}

function handleCsvFileUpload(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => parseAndRenderCsvPreview(String(reader.result || ''));
  reader.readAsText(file);
}

function loadSampleCsvIntoPreview() {
  parseAndRenderCsvPreview(SAMPLE_CSV_TEXT);
}

function parseAndRenderCsvPreview(csvText) {
  const lines = csvText.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) {
    showToast('CSV needs a header row and at least 1 shift row.');
    return;
  }
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',').map(c => c.trim());
    if (cols.length < 8) continue;
    rows.push({
      hospital: cols[0],
      department: cols[1],
      role: cols[2],
      title: cols[3],
      date: cols[4],
      shiftTime: cols[5],
      hours: Number(cols[6]) || 12,
      pay: Number(cols[7]) || 12000,
      distanceKm: Number(cols[8]) || 4.0,
      certRequired: cols[9] || 'MBBS',
      urgent: String(cols[10]).toLowerCase() === 'true',
      notes: cols[11] || 'Uploaded via hospital CSV roster.'
    });
  }
  csvDraftRows = rows;
  const box = document.getElementById('csv-preview-box');
  if (!box) return;
  box.innerHTML = `
    <div class="csv-table-wrap" style="margin-bottom:12px;">
      <table class="csv-table">
        <thead>
          <tr><th>Role</th><th>Title</th><th>Hospital</th><th>Date</th><th>Pay</th><th>Urgent</th></tr>
        </thead>
        <tbody>
          ${rows.map(r => `
            <tr>
              <td>${escapeHtml(r.role)}</td>
              <td><strong>${escapeHtml(r.title)}</strong></td>
              <td>${escapeHtml(r.hospital)}</td>
              <td class="tabular">${escapeHtml(r.date)}</td>
              <td class="tabular">${formatINR(r.pay)}</td>
              <td>${r.urgent ? '<span class="pill pill-urgent">URGENT</span>' : 'No'}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
    <button type="button" class="btn btn-primary btn-full" onclick="publishCsvRows()">
      Publish All ${rows.length} Slots to Marketplace
    </button>
  `;
}

function publishCsvRows() {
  if (!csvDraftRows.length) return;
  csvDraftRows.forEach((r, idx) => {
    state.shifts.unshift({
      id: `csv-${Date.now()}-${idx}`,
      ...r,
      tonight: r.date === '2026-12-09',
      status: 'OPEN',
      bookedBy: null
    });
  });
  state.alerts.unshift({
    id: 'al-' + Date.now(),
    type: 'URGENT',
    title: `${csvDraftRows.length} new roster shifts published`,
    body: `Hospital coordinators uploaded ${csvDraftRows.length} new slots ready for Instant Book.`,
    time: 'Just now',
    unread: true
  });
  const count = csvDraftRows.length;
  csvDraftRows = [];
  saveState();
  closeModal();
  showToast(`Published ${count} shifts from CSV roster!`);
  render();
}

/* Initial Render */
render();
