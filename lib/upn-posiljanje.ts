import "server-only";
import { generirajUpnQrPng } from "./upn-server";
import { sendMail } from "./mailer";
import { upnEmailHtml, upnEmailText, upnEmailSubject } from "./emails/upn";

/**
 * Skupna logika za pošiljanje UPN naloga z QR kodo po e-pošti.
 * Uporabljata jo strežniška akcija (gumb v aplikaciji) in dnevni cron,
 * da je vsebina sporočila povsod enaka.
 */

export interface UpnPlaciloZaPosiljanje {
  id: string;
  znesek: number;
  namen: string | null;
  sklic: string | null;
  datum_zapadlosti: string | null;
  clani: { ime: string; priimek: string; email: string | null } | null;
}

export interface UpnKlubZaPosiljanje {
  ime: string;
  iban: string | null;
  naslov: string | null;
  posta: string | null;
}

export type UpnPosiljkaRezultat =
  | { ok: true; email: string }
  | { ok: false; napaka: string };

/**
 * Pošlje en UPN nalog članu. `uvod` neobvezno nadomesti privzeto uvodno
 * besedilo (uporablja ga opomnik s klubovim lastnim besedilom).
 */
export async function posljiUpnNalog(
  p: UpnPlaciloZaPosiljanje,
  klub: UpnKlubZaPosiljanje,
  uvod?: string | null,
): Promise<UpnPosiljkaRezultat> {
  const email = p.clani?.email?.trim();
  if (!email || !email.includes("@")) {
    return { ok: false, napaka: "Član nima veljavnega e-poštnega naslova." };
  }
  if (!klub.iban) {
    return { ok: false, napaka: "IBAN kluba ni nastavljen." };
  }

  const imeClana = `${p.clani?.ime ?? ""} ${p.clani?.priimek ?? ""}`.trim();
  const namen = p.namen?.trim() || "Članarina";

  let qrPng: Buffer;
  try {
    qrPng = await generirajUpnQrPng({
      imePlacnika: imeClana,
      imePrejemnika: klub.ime,
      ulicaPrejemnika: klub.naslov,
      krajPrejemnika: klub.posta,
      iban: klub.iban,
      znesek: Number(p.znesek),
      namen,
      sklic: p.sklic,
      rokPlacila: p.datum_zapadlosti,
    });
  } catch (err) {
    return {
      ok: false,
      napaka: err instanceof Error ? err.message : "Napaka pri generiranju QR kode.",
    };
  }

  const podatki = {
    imeClana: p.clani?.ime ?? imeClana,
    imeKluba: klub.ime,
    iban: klub.iban,
    sklic: p.sklic,
    znesek: Number(p.znesek),
    namen,
    rok: p.datum_zapadlosti,
    qrCid: "upnqr",
    uvod: uvod ?? null,
  };

  const rezultat = await sendMail({
    to: email,
    subject: upnEmailSubject(podatki),
    text: upnEmailText(podatki),
    html: upnEmailHtml(podatki),
    attachments: [{ filename: "upn-qr.png", content: qrPng, cid: "upnqr" }],
    fromName: klub.ime || undefined,
  });

  if (!rezultat.ok) return { ok: false, napaka: rezultat.error };
  return { ok: true, email };
}

/** Polja, ki jih mora poizvedba vrniti za `posljiUpnNalog`. */
export const UPN_PLACILO_SELECT =
  "id, znesek, namen, sklic, datum_zapadlosti, clani(ime, priimek, email)";
