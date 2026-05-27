function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function leadApprovedHtml(ime: string, imeKluba: string, confirmUrl: string): string {
  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #16a34a;">Dobrodošli na klubis.si, ${esc(ime)}!</h2>
      <p style="color: #475569; line-height: 1.6;">
        Vaša prijava za <strong>${esc(imeKluba)}</strong> je bila odobrena.
      </p>
      <p style="color: #475569; line-height: 1.6;">
        Za dokončanje registracije kliknite spodnji gumb. Po potrditvi vam bomo poslali povezavo za prvo prijavo.
      </p>
      <p style="margin: 32px 0;">
        <a href="${confirmUrl}" style="display: inline-block; background: #16a34a; color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 600;">Potrdi email in dokončaj registracijo</a>
      </p>
      <p style="color: #94a3b8; font-size: 12px;">
        Če gumb ne deluje, kopirajte to povezavo v brskalnik:<br/>
        <span style="word-break: break-all;">${confirmUrl}</span>
      </p>
    </div>
  `;
}
