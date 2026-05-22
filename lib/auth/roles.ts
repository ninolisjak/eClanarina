export type Vloga = "admin" | "tajnik" | "blagajnik" | "trener" | "clan";

export const VLOGA_LABEL: Record<string, string> = {
  admin: "Predsednik",
  tajnik: "Tajnik",
  blagajnik: "Blagajnik",
  trener: "Trener",
  clan: "Član",
};

export type Raven = "uredi" | "branje" | false;

export interface Dovoljenja {
  /** Ima dostop do admin portala (/dashboard). Člani uporabljajo /portal. */
  dashboard: boolean;
  clani: Raven;
  placila: boolean;
  sporocila: boolean;
  selekcije: Raven;
  nastavitve: boolean;
}

export function dovoljenja(vloga: string | null | undefined): Dovoljenja {
  switch (vloga) {
    case "admin":
    case "tajnik":
      return { dashboard: true, clani: "uredi", placila: true, sporocila: true, selekcije: "uredi", nastavitve: true };
    case "blagajnik":
      return { dashboard: true, clani: "uredi", placila: true, sporocila: true, selekcije: false, nastavitve: false };
    case "trener":
      return { dashboard: true, clani: "branje", placila: false, sporocila: false, selekcije: "branje", nastavitve: false };
    default:
      // clan ali neznano — brez dostopa do dashboarda
      return { dashboard: false, clani: false, placila: false, sporocila: false, selekcije: false, nastavitve: false };
  }
}
