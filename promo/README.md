# klubis promo video (Remotion)

A standalone Remotion project, separate from the Next.js app (it has its own `package.json` and
the root `tsconfig.json` excludes it). About 40 s, 30 fps, in two formats:

| Composition | Size | Use |
|---|---|---|
| `KlubisPromo` | 1920×1080 | YouTube, landing page, LinkedIn |
| `KlubisPromoVertical` | 1080×1920 | Reels, TikTok, Shorts, Stories |

```bash
npm install
npm run studio            # live preview + timeline in the browser
npm run render            # out/klubis-promo.mp4
npm run render:vertical   # out/klubis-promo-9x16.mp4
npm run still             # out/thumbnail.png
```

## Structure

- `src/KlubisPromo.tsx` — scene order and length (`SCENES`); change one number and everything after it shifts
- `src/scenes/*` — one file per scene: Hook → Reveal → Members → UpnQr → Reminders → Dashboard → Savings → Cta
- `src/components.tsx` — shared pieces (background, headline with italic `*word*`, card, pill, wordmark)
- `src/theme.ts` — landing-page colors, Instrument Serif + DM Sans fonts (with `latin-ext` for č/š/ž), `eur()` formatter

Each scene checks `useIsVertical()` and lays itself out for the format, so both videos come from the same code.

The QR code in the UPN scene is real and opens https://klubis.si. All names, amounts and the IBAN are
made-up example data (SI56 1910 0000 0123 438 is the IBAN commonly used in examples).

There is no music: add a licensed track with `<Audio src={staticFile("music.mp3")} />` in `KlubisPromo.tsx`.
