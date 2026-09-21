/**
 * Sporočilo s povezavo za prvo prijavo v klubis.
 *
 * Supabase `admin.generateLink()` povezavo samo ustvari in je NE pošlje —
 * pošljemo jo sami prek istega SMTP-ja kot vsa druga sporočila, da je videz
 * enoten in da ni odvisnosti od Supabase predlog.
 */

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function prvaPrijavaSubject(imeKluba: string): string {
  return `Vaš dostop do klubis.si — ${imeKluba}`;
}

export function prvaPrijavaText(ime: string, imeKluba: string, povezava: string): string {
  return [
    `Pozdravljeni, ${ime}!`,
    "",
    `Račun za klub ${imeKluba} je pripravljen.`,
    "",
    "S to povezavo se prvič prijavite in nastavite geslo:",
    povezava,
    "",
    "Povezava velja 1 uro in jo je mogoče uporabiti enkrat.",
    "Če je potekla, na strani za prijavo kliknite »Pozabljeno geslo?«.",
    "",
    "Lep pozdrav,",
    "ekipa klubis.si",
  ].join("\n");
}

export function prvaPrijavaHtml(ime: string, imeKluba: string, povezava: string): string {
  return `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:560px;margin:0 auto;color:#0f172a">
      <p style="font-size:16px;line-height:1.6">Pozdravljeni, ${esc(ime)}!</p>
      <p style="font-size:15px;line-height:1.6;color:#475569">
        Račun za klub <strong>${esc(imeKluba)}</strong> je pripravljen. S spodnjo povezavo se prvič
        prijavite in nastavite svoje geslo.
      </p>

      <div style="text-align:center;margin:28px 0">
        <a href="${esc(povezava)}"
           style="display:inline-block;background:#16a34a;color:#ffffff;text-decoration:none;
                  font-weight:600;font-size:15px;padding:14px 28px;border-radius:12px">
          Prijava in nastavitev gesla
        </a>
      </div>

      <p style="font-size:13px;color:#64748b;line-height:1.6">
        Povezava velja 1 uro in jo je mogoče uporabiti enkrat. Če je že potekla, na strani za prijavo
        kliknite <strong>Pozabljeno geslo?</strong> in prejeli boste novo.
      </p>
      <p style="font-size:13px;color:#64748b;line-height:1.6">
        Če gumb ne deluje, prilepite to povezavo v brskalnik:<br>
        <span style="word-break:break-all;color:#0f172a">${esc(povezava)}</span>
      </p>

      <p style="font-size:15px;line-height:1.6;margin-top:28px">Lep pozdrav,<br>ekipa klubis.si</p>
    </div>
  `;
}
