# Handoff — where we left off

**Last session:** 2026-09-21 — recurring billing, billing months + member pause, bank statement import.
**Branch:** `prototype`. Commit `f175135` covers the UPN/payments rework; everything from 2026-09-21 is **uncommitted**.

---

## Run these SQL migrations before testing (in order)

Both are new and the app **will not load** without them:

```
supabase/migrate_ponavljajoca.sql
supabase/migrate_meseci_in_izpiski.sql
```

Then restart the dev server:

```bash
npm run dev:clean
```

---

## What exists now

**Recurring membership fees.** Per membership type: auto-billing on/off, day of month (1-28),
month of year for annual/semi-annual, due-date offset, and whether to email the UPN QR immediately.
Runs inside the existing daily cron (`/api/cron/opomniki`) because Vercel Hobby caps you at 2 cron
jobs and both were already taken. Idempotent via `placila.obdobje` + a unique index, so re-runs and
manual triggers are safe. Dates are computed in Europe/Ljubljana, not UTC.

**Billing months.** `tipi_clanarin.meseci` picks which months a fee is charged (clubs usually skip
July/August). A single member can override with `clani.meseci_clanarine`.

**Member pause.** `clani.clanarina_pavzirana` + optional `clanarina_pavza_do`. The cron clears expired
pauses automatically, so nobody stays unbilled by accident.

**Full payment slip (položnica) as PDF.** Every UPN email now carries an A4 PDF: club letterhead,
amount/purpose/due date, manual-entry data, a cut line, then the 99 mm payment order with the QR.
Also downloadable from the QR modal ("Položnica (PDF)"). Built with pdf-lib so the font is subset —
34 kB per slip instead of 1.4 MB, which is what makes bulk sending viable.

**Bank statement import.** `/dashboard/placila/izpiski` — upload camt.053 XML from the club's e-bank,
system reads credits, matches them to open invoices by sklic, and proposes them. The treasurer confirms;
nothing is marked paid automatically. Short transfers become `delno`. Re-uploading the same file does
nothing (deduped on the bank's transaction reference).

---

## Verified / not verified

Verified: `npx tsc --noEmit` clean; production build clean (built into `.next-check` so the running dev
server was not disturbed — `NEXT_DIST_DIR` now exists in `next.config.js` for exactly that); 21 unit
assertions on the recurrence scheduling (incl. the UTC/Ljubljana midnight boundary and semi-annual month
wrap); 18 assertions on the camt.053 parser using a realistic NLB-shaped statement (credits vs debits,
structured vs free-text sklic, unbooked entries, partial payment, bad-file error message).

Also fixed in passing: the existing member/payment **PDF exports silently dropped Č and č**
(jsPDF's built-in fonts lack that glyph). `ExportButton` now loads Roboto dynamically before exporting.

Not verified: nothing has been clicked through in the browser, because it needs the migrations plus a
login. The camt parser was tested against a synthetic statement — **test it against one real export
from the club's actual bank**, since banks vary in how they fill the remittance fields.

---

## Known gaps

1. Real-device QR scan works (confirmed by the user 2026-09-21).
1b. The slip PDF was verified by rasterising it and decoding the QR back out — but nobody has yet
   printed one on paper and paid it at a bank counter.
2. Partial payments: an invoice marked `delno` still emails the full amount; there is no remaining-balance concept.
3. PSD2 / open-banking auto-sync and SEPA direct debit are not built — statement upload is the manual-but-free path.
4. Stripe subscriptions / tier gating still deferred.
5. ESLint is still not configured (`next lint` prompts interactively).

---

## Gotcha worth remembering

Never run `next build` while the dev server is running against the same `.next` — it strands the dev
server's chunks and the browser shows "missing required error components, refreshing...". Use:

```bash
NEXT_DIST_DIR=.next-check npx next build
```
