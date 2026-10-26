import "server-only";
import { PDFDocument, rgb, type PDFFont, type PDFImage, type PDFPage, type RGB } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { ROBOTO_REGULAR_BASE64 } from "./fonts/roboto";
import { generirajUpnQrPng } from "./upn-server";
import { pripraviUpn, formatirajSklic, type UpnParams } from "./upn";
import { formatirajIban } from "./iban";

/**
 * Plačilni nalog UPN QR kot PDF — cela položnica, ne le QR koda.
 *
 * List A4 je razdeljen tako, kot predvideva standard ZBS za različico
 * »UPN QR A4 s pismom«: zgoraj spremni dopis kluba, spodaj plačilni nalog
 * višine 99 mm, ki ga član lahko odreže in odnese na banko ali pošto.
 *
 * QR koda je ista kot v e-pošti (verzija 15, ECI ISO-8859-2), zato jo
 * bančne aplikacije preberejo enako kot s zaslona.
 *
 * Uporabljamo pdf-lib in ne jsPDF, ker zna pisavo obrezati na dejansko
 * uporabljene znake — nastali PDF je okoli 60 kB namesto 1,4 MB, kar je
 * pri pošiljanju stotim članom bistvena razlika.
 *
 * Vsa postavitev je v milimetrih, z izhodiščem v zgornjem levem kotu lista.
 */

const MM = 72 / 25.4;
const STRAN_S = 210;
const STRAN_V = 297;
const NALOG_V = 99;          // višina plačilnega naloga po standardu
const NALOG_VRH = STRAN_V - NALOG_V;

const TEMNA = rgb(0.06, 0.09, 0.16);
const SIVA = rgb(0.39, 0.45, 0.55);
const CRTA = rgb(0.80, 0.84, 0.88);

export interface UpnPdfPodatki extends UpnParams {
  /** Ime člana za nagovor v dopisu (če se razlikuje od imena plačnika). */
  nagovor?: string | null;
  /** Neobvezno besedilo dopisa nad nalogom. */
  sporocilo?: string | null;
  /** Klub je zavezanec za DDV — sicer položnica navede, zakaj DDV ni obračunan. */
  ddvZavezanec?: boolean | null;
}

export const OPOMBA_DDV =
  "DDV ni obračunan na podlagi 1. odstavka 94. člena ZDDV-1 (nismo zavezanci za DDV).";

function formatZnesek(z: number): string {
  return z.toLocaleString("sl-SI", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatDatum(iso: string | null | undefined): string {
  if (!iso) return "—";
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return m ? `${m[3]}. ${m[2]}. ${m[1]}` : iso;
}

/** Orodja za risanje v milimetrih; y se meri od vrha lista navzdol. */
function platno(stran: PDFPage, font: PDFFont) {
  const sirina = (t: string, v: number) => font.widthOfTextAtSize(t, v) / MM;

  const skrajsaj = (t: string, v: number, maxMm: number): string => {
    if (sirina(t, v) <= maxMm) return t;
    let r = t;
    while (r.length > 1 && sirina(r + "…", v) > maxMm) r = r.slice(0, -1);
    return r + "…";
  };

  const razlomi = (t: string, v: number, maxMm: number): string[] => {
    const besede = t.split(/\s+/).filter(Boolean);
    const vrstice: string[] = [];
    let cur = "";
    for (const b of besede) {
      const poskus = cur ? `${cur} ${b}` : b;
      if (sirina(poskus, v) <= maxMm) cur = poskus;
      else {
        if (cur) vrstice.push(cur);
        cur = b;
      }
    }
    if (cur) vrstice.push(cur);
    return vrstice;
  };

  const pisi = (
    t: string,
    x: number,
    y: number,
    v: number,
    barva: RGB = TEMNA,
    poravnava: "levo" | "sredina" = "levo",
  ) => {
    const xx = poravnava === "sredina" ? x - sirina(t, v) / 2 : x;
    stran.drawText(t, { x: xx * MM, y: (STRAN_V - y) * MM, size: v, font, color: barva });
  };

  const crta = (x1: number, y: number, x2: number, debelina = 0.4) => {
    stran.drawLine({
      start: { x: x1 * MM, y: (STRAN_V - y) * MM },
      end: { x: x2 * MM, y: (STRAN_V - y) * MM },
      thickness: debelina,
      color: CRTA,
    });
  };

  const okvir = (x: number, y: number, s: number, v: number, debelina = 0.6) => {
    stran.drawRectangle({
      x: x * MM,
      y: (STRAN_V - y - v) * MM,
      width: s * MM,
      height: v * MM,
      borderColor: CRTA,
      borderWidth: debelina,
    });
  };

  const slika = (img: PDFImage, x: number, y: number, s: number, v: number) => {
    stran.drawImage(img, { x: x * MM, y: (STRAN_V - y - v) * MM, width: s * MM, height: v * MM });
  };

  return { pisi, crta, okvir, slika, skrajsaj, razlomi };
}

/** Generira položnico kot PDF (Buffer). */
export async function generirajUpnPdf(p: UpnPdfPodatki): Promise<Buffer> {
  // Preveri in normalizira podatke; vrže razumljivo napako pri neveljavnem IBAN-u.
  const d = pripraviUpn(p);
  const qrPng = await generirajUpnQrPng(p, 8);

  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  // subset: true obreže pisavo na dejansko uporabljene znake.
  const font = await pdf.embedFont(Buffer.from(ROBOTO_REGULAR_BASE64, "base64"), { subset: true });
  const qr = await pdf.embedPng(qrPng);

  pdf.setTitle(`Plačilni nalog — ${d.namen}`);
  pdf.setCreator("klubis.si");
  pdf.setProducer("klubis.si");

  const stran = pdf.addPage([STRAN_S * MM, STRAN_V * MM]);
  const { pisi, crta, okvir, slika, skrajsaj, razlomi } = platno(stran, font);

  const rob = 20;
  const vsebinaS = STRAN_S - rob * 2;

  // ---------------------------------------------------------------------
  // Zgornji del: spremni dopis
  // ---------------------------------------------------------------------
  let y = 22;
  pisi(skrajsaj(d.imePrejemnika, 16, vsebinaS), rob, y, 16);

  const naslovKluba = [d.ulicaPrejemnika, d.krajPrejemnika].filter(Boolean).join(", ");
  if (naslovKluba) {
    y += 5;
    pisi(skrajsaj(naslovKluba, 9, vsebinaS), rob, y, 9, SIVA);
  }

  y += 16;
  pisi("Plačilni nalog", rob, y, 13);

  y += 9;
  const nagovor = (p.nagovor ?? d.imePlacnika).trim();
  pisi(`Spoštovani${nagovor ? " " + nagovor : ""},`, rob, y, 10);

  y += 7;
  const uvod =
    p.sporocilo?.trim() ||
    `pošiljamo vam plačilni nalog za: ${d.namen}. Plačate lahko tako, da spodnjo QR kodo skenirate v mobilni banki, ali pa nalog odrežete in ga poravnate na banki oziroma pošti.`;
  for (const vrstica of razlomi(uvod, 10, vsebinaS)) {
    pisi(vrstica, rob, y, 10, SIVA);
    y += 5;
  }

  // Povzetek v okvirju
  y += 5;
  const okvirV = 30;
  okvir(rob, y, vsebinaS, okvirV);
  const povzetek = (oznaka: string, vrednost: string, odmik: number, velikost = 10) => {
    pisi(oznaka, rob + 6, y + odmik, 9, SIVA);
    pisi(skrajsaj(vrednost, velikost, vsebinaS - 56), rob + 50, y + odmik, velikost);
  };
  povzetek("Namen", d.namen, 9);
  povzetek("Znesek", `${formatZnesek(d.znesek)} EUR`, 18, 13);
  povzetek("Rok plačila", formatDatum(p.rokPlacila), 26);
  y += okvirV + 12;

  // Podatki za ročni vnos v spletno banko
  pisi("Podatki za ročni vnos v spletno banko", rob, y, 9, SIVA);
  y += 7;
  const rocno: [string, string][] = [
    ["Prejemnik", d.imePrejemnika],
    ["IBAN", formatirajIban(d.iban)],
    ["Referenca", formatirajSklic(d.sklic)],
    ["Namen", d.namen],
  ];
  for (const [oznaka, vrednost] of rocno) {
    pisi(oznaka, rob, y, 9, SIVA);
    pisi(skrajsaj(vrednost, 10, vsebinaS - 36), rob + 34, y, 10);
    y += 6;
  }

  // ---------------------------------------------------------------------
  // Črta za odrez
  // ---------------------------------------------------------------------
  if (!p.ddvZavezanec) {
    pisi(skrajsaj(OPOMBA_DDV, 8, vsebinaS), rob, NALOG_VRH - 16, 8, SIVA);
  }

  pisi("odrežite in odnesite na banko ali pošto", STRAN_S / 2, NALOG_VRH - 8, 7.5, SIVA, "sredina");
  crta(10, NALOG_VRH - 5, STRAN_S - 10, 0.5);

  // ---------------------------------------------------------------------
  // Spodnji del: plačilni nalog UPN QR
  // ---------------------------------------------------------------------
  const nx = 10;
  const ns = STRAN_S - 20;
  const nv = NALOG_V - 9;
  okvir(nx, NALOG_VRH, ns, nv, 0.8);

  // QR koda levo
  const qrVel = 36;
  const qrX = nx + 6;
  slika(qr, qrX, NALOG_VRH + 7, qrVel, qrVel);
  pisi("Skenirajte v mobilni banki", qrX + qrVel / 2, NALOG_VRH + 7 + qrVel + 5, 7.5, SIVA, "sredina");
  pisi("(Skeniraj in plačaj)", qrX + qrVel / 2, NALOG_VRH + 7 + qrVel + 9, 7.5, SIVA, "sredina");

  // Polja desno od QR kode
  const px = nx + 56;
  const ps = ns - 62;
  let py = NALOG_VRH + 11;
  const polje = (oznaka: string, vrednost: string, veliko = false) => {
    pisi(oznaka.toUpperCase(), px, py, 7, SIVA);
    const vel = veliko ? 15 : 10;
    pisi(skrajsaj(vrednost, vel, ps), px, py + (veliko ? 7.5 : 5.5), vel);
    py += veliko ? 13 : 11;
    crta(px, py - 4, px + ps);
  };

  polje("Znesek", `${formatZnesek(d.znesek)} EUR`, true);
  polje("IBAN prejemnika", formatirajIban(d.iban));
  polje("Referenca prejemnika", formatirajSklic(d.sklic));
  polje("Prejemnik", [d.imePrejemnika, d.ulicaPrejemnika, d.krajPrejemnika].filter(Boolean).join(", "));
  polje("Namen plačila", d.namen);
  polje("Rok plačila", formatDatum(p.rokPlacila));

  // Plačnik v vznožju naloga
  const dno = NALOG_VRH + nv - 11;
  pisi("PLAČNIK", nx + 6, dno, 7, SIVA);
  pisi(
    skrajsaj([d.imePlacnika, d.ulicaPlacnika, d.krajPlacnika].filter(Boolean).join(", ") || "—", 10, ns - 12),
    nx + 6,
    dno + 5,
    10,
  );

  return Buffer.from(await pdf.save());
}
