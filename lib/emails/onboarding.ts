function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function welcomeHtml(ime: string, imeKluba: string, appUrl: string): string {
  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #16a34a;">Dobrodošli na klubis.si, ${esc(ime)}!</h2>
      <p style="color: #475569; line-height: 1.6;">
        Vaš klub <strong>${esc(imeKluba)}</strong> je pripravljen. Tukaj je, kako začeti v treh korakih:
      </p>
      <ol style="color: #475569; line-height: 2;">
        <li>Dodajte <strong>TRR (IBAN)</strong> kluba v Nastavitvah — potreben je za UPN QR kode.</li>
        <li>Ustvarite <strong>tip članarine</strong> (npr. Letna članarina, 50 €).</li>
        <li>Dodajte prvega <strong>člana</strong> in mu pošljite UPN položnico.</li>
      </ol>
      <p style="margin: 32px 0;">
        <a href="${appUrl}/dashboard" style="display: inline-block; background: #16a34a; color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 600;">Pojdi na nadzorno ploščo</a>
      </p>
      <p style="color: #94a3b8; font-size: 12px;">
        Vprašanja? Odgovorite na ta email — z veseljem pomagamo.
      </p>
    </div>
  `;
}

export function nudgeIbanHtml(ime: string, imeKluba: string, appUrl: string): string {
  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #d97706;">Manjka vam TRR za UPN QR kode</h2>
      <p style="color: #475569; line-height: 1.6;">
        Pozdravljeni, ${esc(ime)}! Klub <strong>${esc(imeKluba)}</strong> je skoraj pripravljen — le IBAN še manjka.
      </p>
      <p style="color: #475569; line-height: 1.6;">
        Brez TRR-ja ne moremo generirati UPN QR kod za vaše člane. Dodajte ga v Nastavitvah — traja manj kot minuto.
      </p>
      <p style="margin: 32px 0;">
        <a href="${appUrl}/dashboard/nastavitve" style="display: inline-block; background: #d97706; color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 600;">Dodaj TRR v Nastavitvah</a>
      </p>
      <p style="color: #94a3b8; font-size: 12px;">
        Vprašanja? Odgovorite na ta email.
      </p>
    </div>
  `;
}

export function nudgeMembersHtml(ime: string, imeKluba: string, appUrl: string): string {
  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #2563eb;">Dodajte prvega člana v ${esc(imeKluba)}</h2>
      <p style="color: #475569; line-height: 1.6;">
        Pozdravljeni, ${esc(ime)}! Klub je postavljen — čas je za prve člane.
      </p>
      <p style="color: #475569; line-height: 1.6;">
        Člane lahko dodate ročno ali uvozite iz Excela. Po dodajanju jim takoj generirate UPN položnico z QR kodo.
      </p>
      <p style="margin: 32px 0;">
        <a href="${appUrl}/dashboard/clani" style="display: inline-block; background: #2563eb; color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 600;">Dodaj člane</a>
      </p>
      <p style="color: #94a3b8; font-size: 12px;">
        Vprašanja? Odgovorite na ta email.
      </p>
    </div>
  `;
}
