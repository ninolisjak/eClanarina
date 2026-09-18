# Handoff — where we left off

**Last session:** 2026-09-17, payments/UPN QR overhaul.
**Branch:** `prototype` (last commit `95ed1a1`) — **nothing below is committed yet.**

---

## Do this first when you pick this back up

1. Read the diff before touching anything else:
   ```bash
   git status
   git diff -- lib/upn.ts app/actions/placila.ts
   ```
2. Decide how to split the commit(s) — see "Suggested commit split" below. Two unrelated things are mixed into one working tree: the **payments/UPN rework** (this session) and **legal pages + consent checkbox** (already uncommitted *before* this session started, untouched by me).
3. Run the DB migrations before testing payments locally — the payments page will 500 without them:
   ```sql
   -- in Supabase SQL editor, in order:
   supabase/migrate_leads_soglasje.sql
   supabase/migrate_placila_sklic.sql
   ```
4. Scan one real UPN QR code with an actual Slovenian banking app (NLB Klik, mBills, SKB, Intesa). Everything decodes correctly in the automated test (jsQR + iconv-lite), but no human has scanned one with a real bank app yet. This is the one thing I could not verify myself.

---

## What changed this session (payments/UPN QR)

**Why:** the UPN QR codes were not spec-compliant — the old `qrcode` library can't emit the ECI marker the Slovenian banking standard (ZBS) requires, so bank apps could mis-render šumniki or refuse to recognize the code as UPN QR at all. IBAN/sklic weren't validated, amounts rounded to whole euros in the UI, and bulk email still pointed at Resend (unconfigured, unused).

**Fixed / added:**
- `qrcode` → `@nuintun/qrcode` (supports ECI). QR now generated as version 15 / ECC M / ECI ISO-8859-2, matching the ZBS technical standard exactly.
- New [lib/iban.ts](lib/iban.ts) — mod-97 IBAN validation + formatting.
- Rewrote [lib/upn.ts](lib/upn.ts) — validates/normalizes IBAN and sklic (SI/RF model rules, no spaces, `SI99` when empty), truncates fields to spec limits (33/42/26 chars), strips newlines, maps `€`/dashes to Latin-2. Isomorphic (browser canvas + Node fallback).
- New [lib/upn-server.ts](lib/upn-server.ts) — server-only PNG rendering via `pngjs` for email attachments.
- New [lib/emails/upn.ts](lib/emails/upn.ts) — shared UPN email template (subject/text/html).
- Fixed currency rounding bug in [lib/mockData.ts](lib/mockData.ts) `formatEUR` (was showing 45,50 € as "46 €").
- [app/actions/placila.ts](app/actions/placila.ts) — added `oznaciPlacano`, `ustvariPlacilaZaVse` (bulk-create one invoice per member), `posljiUpnEmail`, `posljiUpnVsem`. Validates sklic/IBAN server-side before sending.
- New components: [BulkPlacilaModal.tsx](components/BulkPlacilaModal.tsx) ("Članarine za vse"), [PosljiUpnVsemButton.tsx](components/PosljiUpnVsemButton.tsx), [EditPlaciloModal.tsx](components/EditPlaciloModal.tsx) (already existed as untracked file, kept).
- [components/UpnQrModal.tsx](components/UpnQrModal.tsx) — now shows copyable IBAN/sklic, "Pošlji po e-pošti" button.
- [components/PlacilaTable.tsx](components/PlacilaTable.tsx) — one-click "Plačano", shows `upn_poslan_at`.
- [app/api/cron/opomniki/route.ts](app/api/cron/opomniki/route.ts) — now also flips overdue `neplacano` → `zapadlo` daily, uses the new email template.
- [app/api/posli-email/route.ts](app/api/posli-email/route.ts) — moved off Resend to SMTP (`lib/mailer.ts`), recipients restricted to the club's own members.
- Removed `qrcode` and `resend` packages entirely; added `@nuintun/qrcode`, `pngjs`, `server-only`.
- New migration [supabase/migrate_placila_sklic.sql](supabase/migrate_placila_sklic.sql) — adds `placila.stevilka` (auto-increment, backs the `SI00 <n>` default sklic trigger) and `placila.upn_poslan_at`.

**Verified:**
- Standalone decode test in session scratchpad (`qrtest/test.js`, not in repo) — IBAN validation, sklic validation, full UPN payload (all 21 fields), Latin-2 byte-for-byte match against `iconv-lite`, jsQR decode of the rendered PNG confirms ECI 000004 + version 15 + correct bytes. All assertions passed.
- `npx tsc --noEmit` — clean.
- `npx next build` — succeeds, all routes compile.
- `next lint` — not runnable as-is, repo has no ESLint config yet (prompts interactively). Pre-existing gap, not introduced this session.

**Not done / explicitly deferred:**
- Partial payments (`delno`) still email the full invoice amount — no "remaining balance" concept.
- No bank statement import / auto-matching — marking paid is still manual.
- Stripe subscriptions & tier gating — still deferred per CLAUDE.md.

---

## What was already sitting uncommitted before this session (untouched by me)

- `app/dpa/`, `app/pogoji/`, `app/zasebnost/` — new legal pages.
- `supabase/migrate_leads_soglasje.sql` — adds consent-timestamp column to `leads`.
- Consent checkbox wiring in `app/(auth)/registracija/page.tsx`, `components/landing/SignupModal.tsx`, `app/api/leads/prijava/route.ts`, `app/sitemap.ts`, `components/landing/Footer.tsx`.

I left these as I found them. Review before committing — I have no context on whether the legal page copy is finished/approved.

---

## Suggested commit split

```
1. Legal pages + consent checkbox (pre-existing WIP, not from this session)
2. UPN QR / payments overhaul (this session)
```
Keeping them separate makes it easy to tell later which change fixed what if anything regresses.

---

## Env vars to double check before deploying

Same as `.env.example`, but note: `RESEND_API_KEY` / `RESEND_FROM_EMAIL` are gone — everything email now goes through `SMTP_HOST` / `SMTP_PORT` / `EMAIL_USER` / `EMAIL_PASS` / `SMTP_FROM_NAME`. If those aren't set in Vercel, bulk email, UPN sends, and reminders will all silently no-op with a Slovenian error message (they fail gracefully, not silently).

See `.claude/CLAUDE.md` → "Current implementation status" for the full up-to-date feature list, and `.claude/CLAUDE.md` → "DB notes" for the full migration order.
