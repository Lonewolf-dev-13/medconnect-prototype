# MedConnect Interactive Prototype

A lightweight **HTML + CSS + JavaScript** interactive prototype for **MedConnect** (*Verified Care Network*), featuring a live **5-theme switcher**, **Clinician mobile app**, and **Hospital Coordinator slot & roster portal**.

## Quick Start

Open `index.html` directly in any browser, or serve locally:

```bash
npx serve .
```

## What's Included

- **Top Preview Bar (`index.html`, `styles.css`):**
  - Switch live between 5 color themes while preserving the original red-and-black/white **MedConnect** logo:
    1. `Ice Navy` (`#F6F8FB` + `#0F172A` + `#0284C7`)
    2. `Warm Teal` (`#FAF9F6` + `#0F4C5C`)
    3. `Hospital Blue` (`#F3F6FC` + `#005EB8`)
    4. `Neutral Mist` (`#F7F7F8` + `#18181B` + `#DC2626`)
    5. `Dark Crimson` (`#0B0F17` + `#141B29` + `#E11D48`)
  - Switch between **Clinician App** and **Hospital Coordinator** views with shared live state.
- **Clinician App (`app.js`):**
  - `Sign-in Screen` (OTP, 4 demo accounts, hidden `⚙ Server` config modal)
  - `Shifts` (List with quick filters, 1-tap **Instant Book**, Shift Detail sheet, actionable *Not eligible* unlock flow, and Calendar with *Mark day off*)
  - `Check-in` (QR Check-in + duty timer + shift completion)
  - `Wallet` (Digital Council ID, Verify QR modal, device binding, certificate verification)
  - `Earnings` (Escrow split, Instant UPI withdrawal, TDS u/s 194J ledger & Form 16A summary)
  - `Alerts` (Live notifications + actionable empty state)
- **Hospital Coordinator Portal (`app.js`):**
  - Live KPI strip (`Open Slots`, `Urgent Unfilled`, `Instant Booked`, `Completed & Paid`)
  - **Post Shift Slot** form (publishes immediately to Clinician feed)
  - **Upload Roster CSV** modal (supports uploading `sample-roster.csv` or 1-click sample load)
  - **Verify QR Check-in** and **Sign Off & Release Escrow**
