import { XMLParser } from "fast-xml-parser";

/**
 * Branje bančnih izpiskov v standardu ISO 20022 — camt.053 (dnevni/mesečni
 * izpisek) in camt.052 (vmesni promet). Ta obliko ponujajo vse slovenske
 * poslovne banke v spletni banki (NLB Proklik, Bank@Net, SKB NET, Intesa …).
 *
 * Iz izpiska nas zanimajo samo prilivi (CRDT) in njihov sklic, saj je sklic
 * tisti, ki plačilo poveže s članom.
 */

export interface IzpiskaTransakcija {
  /** Enolična oznaka za idempotenco ob ponovnem uvozu iste datoteke. */
  kljuc: string;
  /** Datum knjiženja (YYYY-MM-DD). */
  datum: string;
  /** Znesek v EUR, vedno pozitiven (prilivi). */
  znesek: number;
  valuta: string;
  /** Sklic brez presledkov, velike črke (npr. SI002026-15) ali null. */
  sklic: string | null;
  /** Ime plačnika, če ga izpisek vsebuje. */
  placnik: string | null;
  /** Namen / prosto besedilo. */
  opis: string | null;
}

export interface IzpiskaRezultat {
  transakcije: IzpiskaTransakcija[];
  /** IBAN računa iz izpiska, če je naveden. */
  iban: string | null;
  /** Koliko vrstic je bilo preskočenih, ker so odlivi. */
  odlivov: number;
}

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  // Banke uporabljajo različne predpone imenskih prostorov (ns:, Doc: …).
  removeNSPrefix: true,
  // Vrednosti beremo kot nize — sklic "00 2026-15" se ne sme spremeniti v število.
  parseTagValue: false,
  parseAttributeValue: false,
  trimValues: true,
});

/** Karkoli (objekt, polje, undefined) pretvori v polje. */
function vPolje<T>(v: T | T[] | undefined | null): T[] {
  if (v === undefined || v === null) return [];
  return Array.isArray(v) ? v : [v];
}

/** Iz vozlišča potegne besedilo — element je lahko niz ali objekt z #text. */
function besedilo(v: unknown): string | null {
  if (v === null || v === undefined) return null;
  if (typeof v === "string") return v.trim() || null;
  if (typeof v === "number") return String(v);
  if (typeof v === "object") {
    const t = (v as Record<string, unknown>)["#text"];
    if (typeof t === "string") return t.trim() || null;
    if (typeof t === "number") return String(t);
  }
  return null;
}

/** Normalizira sklic: velike črke, brez presledkov in ločil. */
export function normalizirajSklicIzIzpiska(s: string | null | undefined): string | null {
  if (!s) return null;
  const v = s.toUpperCase().replace(/\s+/g, "");
  return v || null;
}

/**
 * Poišče sklic v prostem besedilu, če ga banka ni dala v strukturirano polje.
 * Prepozna oblike SI00 2026-15, SI121234, RF18 5390 …
 */
export function najdiSklicVBesedilu(s: string | null | undefined): string | null {
  if (!s) return null;
  const m = /\b(SI\d{2}[\s-]?[\d-]{1,22}|RF\d{2}[\s-]?[0-9A-Z]{1,21})\b/i.exec(s);
  return m ? normalizirajSklicIzIzpiska(m[1]) : null;
}

function datumIzVozlisca(v: unknown): string | null {
  const t = besedilo(v);
  if (t) return t.slice(0, 10);
  if (v && typeof v === "object") {
    const o = v as Record<string, unknown>;
    const dt = besedilo(o.Dt) ?? besedilo(o.DtTm);
    if (dt) return dt.slice(0, 10);
  }
  return null;
}

/**
 * Razčleni vsebino datoteke camt.053 / camt.052.
 * Vrže Error s slovenskim sporočilom, če datoteka ni v pričakovani obliki.
 */
export function razcleniCamt(xml: string): IzpiskaRezultat {
  let doc: Record<string, any>;
  try {
    doc = parser.parse(xml) as Record<string, any>;
  } catch {
    throw new Error("Datoteke ni bilo mogoče prebrati — ali je res izpisek v obliki XML (camt.053)?");
  }

  const root = doc?.Document ?? doc;
  // camt.053 → BkToCstmrStmt/Stmt, camt.052 → BkToCstmrAcctRpt/Rpt
  const ovoj = root?.BkToCstmrStmt ?? root?.BkToCstmrAcctRpt;
  if (!ovoj) {
    throw new Error(
      "To ni izpisek v obliki camt.053. V spletni banki izberite izvoz »camt.053« oziroma »SEPA XML«.",
    );
  }

  const izpiski = [...vPolje(ovoj.Stmt), ...vPolje(ovoj.Rpt)];
  if (izpiski.length === 0) {
    throw new Error("Izpisek ne vsebuje nobenega obdobja (Stmt).");
  }

  const transakcije: IzpiskaTransakcija[] = [];
  let iban: string | null = null;
  let odlivov = 0;
  let zaporedna = 0;

  for (const izpisek of izpiski) {
    iban ??= besedilo(izpisek?.Acct?.Id?.IBAN) ?? null;

    for (const ntry of vPolje(izpisek?.Ntry)) {
      zaporedna++;

      // Samo prilivi — odlive (stroški, nakazila kluba navzven) preskočimo.
      const smer = besedilo(ntry?.CdtDbtInd);
      if (smer && smer.toUpperCase() !== "CRDT") {
        odlivov++;
        continue;
      }

      // Storniranih / zavrnjenih vrstic ne upoštevamo.
      const status = besedilo(ntry?.Sts);
      if (status && !["BOOK", "BOOKED"].includes(status.toUpperCase())) continue;

      const znesekRaw = besedilo(ntry?.Amt);
      const znesek = znesekRaw ? Number(znesekRaw.replace(",", ".")) : NaN;
      if (!Number.isFinite(znesek) || znesek <= 0) continue;

      const valuta =
        (typeof ntry?.Amt === "object" ? (ntry.Amt as Record<string, unknown>)["@_Ccy"] : null) ?? "EUR";

      const datum =
        datumIzVozlisca(ntry?.BookgDt) ?? datumIzVozlisca(ntry?.ValDt) ?? new Date().toISOString().slice(0, 10);

      // Podrobnosti transakcije so lahko v več vozliščih.
      const txDetajli = vPolje(ntry?.NtryDtls).flatMap((nd: any) => vPolje(nd?.TxDtls));
      const tx = txDetajli[0] ?? {};

      const strukturiran = vPolje(tx?.RmtInf?.Strd)
        .map((s: any) => besedilo(s?.CdtrRefInf?.Ref))
        .find((v) => !!v) ?? null;

      const prosto = vPolje(tx?.RmtInf?.Ustrd).map((u) => besedilo(u)).filter(Boolean).join(" ") || null;
      const dodatno = besedilo(ntry?.AddtlNtryInf);

      const sklic =
        normalizirajSklicIzIzpiska(strukturiran) ??
        najdiSklicVBesedilu(prosto) ??
        najdiSklicVBesedilu(dodatno);

      const placnik =
        besedilo(tx?.RltdPties?.Dbtr?.Nm) ??
        besedilo(tx?.RltdPties?.Dbtr?.Pty?.Nm) ??
        null;

      // Ključ za idempotenco: najprej bančna referenca, sicer sestavljen.
      const kljuc =
        besedilo(ntry?.AcctSvcrRef) ??
        besedilo(tx?.Refs?.TxId) ??
        besedilo(tx?.Refs?.EndToEndId) ??
        `${datum}|${znesek.toFixed(2)}|${sklic ?? ""}|${zaporedna}`;

      transakcije.push({
        kljuc,
        datum,
        znesek: Math.round(znesek * 100) / 100,
        valuta: String(valuta),
        sklic,
        placnik,
        opis: prosto ?? dodatno ?? null,
      });
    }
  }

  return { transakcije, iban, odlivov };
}
