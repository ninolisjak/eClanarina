import { formatirajIban } from "@/lib/iban";
import { formatirajSklic } from "@/lib/upn";

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export interface UpnEmailPodatki {
  imeClana: string;
  imeKluba: string;
  iban: string;
  sklic: string | null;
  znesek: number;
  namen: string;
  /** YYYY-MM-DD ali null */
  rok: string | null;
  /** Content-ID priložene QR slike (brez "cid:"). */
  qrCid: string;
  /** Neobvezno uvodno besedilo (npr. iz opomnika). */
  uvod?: string | null;
}

export function formatZnesek(znesek: number): string {
  return `${Number(znesek).toLocaleString("sl-SI", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
}

export function formatRok(iso: string | null): string {
  if (!iso) return "—";
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return m ? `${m[3]}. ${m[2]}. ${m[1]}` : iso;
}

export function upnEmailSubject(d: Pick<UpnEmailPodatki, "namen" | "imeKluba" | "znesek">): string {
  return `${d.namen} — ${formatZnesek(d.znesek)} (${d.imeKluba})`;
}

export function upnEmailText(d: UpnEmailPodatki): string {
  const vrstice = [
    `Pozdravljeni, ${d.imeClana}!`,
    "",
    d.uvod?.trim() || `Klub ${d.imeKluba} vam pošilja plačilni nalog.`,
    "",
    `Namen: ${d.namen}`,
    `Znesek: ${formatZnesek(d.znesek)}`,
    `Rok plačila: ${formatRok(d.rok)}`,
    "",
    "Podatki za plačilo:",
    `Prejemnik: ${d.imeKluba}`,
    `IBAN: ${formatirajIban(d.iban)}`,
    `Sklic: ${formatirajSklic(d.sklic)}`,
    "",
    "V priponki je cela položnica v PDF-ju — lahko jo natisnete in odnesete na banko ali pošto,",
    "ali pa QR kodo skenirate v mobilni banki (Skeniraj in plačaj / UPN QR).",
    "",
    "Lep pozdrav,",
    d.imeKluba,
  ];
  return vrstice.join("\n");
}

export function upnEmailHtml(d: UpnEmailPodatki): string {
  const vrstica = (oznaka: string, vrednost: string, mono = false) => `
    <tr>
      <td style="padding:8px 12px;color:#64748b;font-size:13px;border-bottom:1px solid #e2e8f0;white-space:nowrap">${esc(oznaka)}</td>
      <td style="padding:8px 12px;color:#0f172a;font-size:14px;border-bottom:1px solid #e2e8f0;${mono ? "font-family:Menlo,Consolas,monospace;" : ""}font-weight:600">${esc(vrednost)}</td>
    </tr>`;

  const uvod = d.uvod?.trim()
    ? esc(d.uvod.trim()).replace(/\n/g, "<br>")
    : `Klub <strong>${esc(d.imeKluba)}</strong> vam pošilja plačilni nalog.`;

  return `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:560px;margin:0 auto;color:#0f172a">
      <p style="font-size:16px;line-height:1.6">Pozdravljeni, ${esc(d.imeClana)}!</p>
      <p style="font-size:15px;line-height:1.6;color:#475569">${uvod}</p>

      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:20px;margin:20px 0;text-align:center">
        <div style="font-size:13px;color:#64748b;margin-bottom:4px">${esc(d.namen)}</div>
        <div style="font-size:30px;font-weight:700;color:#0f172a">${esc(formatZnesek(d.znesek))}</div>
        <div style="font-size:13px;color:#64748b;margin-top:4px">Rok plačila: ${esc(formatRok(d.rok))}</div>
      </div>

      <div style="text-align:center;margin:24px 0">
        <img src="cid:${esc(d.qrCid)}" alt="UPN QR koda" width="260" height="260" style="width:260px;height:260px;border:1px solid #e2e8f0;border-radius:12px" />
        <p style="font-size:13px;color:#64748b;margin:12px 0 0">
          Odprite mobilno banko, izberite <strong>Skeniraj in plačaj</strong> (UPN QR) in skenirajte kodo.
          Vsi podatki se izpolnijo samodejno.<br>
          V priponki je tudi <strong>cela položnica v PDF-ju</strong>, če jo želite natisniti.
        </p>
      </div>

      <p style="font-size:13px;color:#64748b;margin:24px 0 8px">Za ročni vnos v spletno banko:</p>
      <table style="width:100%;border-collapse:collapse;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden">
        ${vrstica("Prejemnik", d.imeKluba)}
        ${vrstica("IBAN", formatirajIban(d.iban), true)}
        ${vrstica("Sklic", formatirajSklic(d.sklic), true)}
        ${vrstica("Znesek", formatZnesek(d.znesek))}
        ${vrstica("Namen", d.namen)}
      </table>

      <p style="font-size:15px;line-height:1.6;margin-top:28px">Lep pozdrav,<br>${esc(d.imeKluba)}</p>
      <p style="color:#94a3b8;font-size:12px;margin-top:32px">
        Sporočilo je poslano prek klubis.si v imenu kluba ${esc(d.imeKluba)}. Za vprašanja odgovorite na ta email.
      </p>
    </div>
  `;
}
