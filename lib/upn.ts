import { encode } from "upnqr";

export interface UpnParams {
  imePlacnika: string;
  ulicaPlacnika?: string;
  krajPlacnika?: string;
  imePrejemnika: string;
  ulicaPrejemnika?: string;
  krajPrejemnika?: string;
  iban: string;
  /** Znesek v EUR (npr. 19.00). Knjižnica ga pretvori v cente sama. */
  znesek: number;
  namen: string;
  sklic?: string;
}

export function generirajUpnString(p: UpnParams): string {
  return encode({
    ime_placnika: p.imePlacnika,
    ulica_placnika: p.ulicaPlacnika ?? "",
    kraj_placnika: p.krajPlacnika ?? "",
    IBAN_prejemnika: p.iban,
    znesek: Math.round(p.znesek * 100),
    koda_namena: "OTHR",
    namen_placila: p.namen,
    referenca_prejemnika: p.sklic ?? "",
    ime_prejemnika: p.imePrejemnika,
    ulica_prejemnika: p.ulicaPrejemnika ?? "",
    kraj_prejemnika: p.krajPrejemnika ?? "",
  });
}
