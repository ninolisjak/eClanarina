export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export interface Database {
  public: {
    Tables: {
      klubi: {
        Row: {
          id: string;
          ime: string;
          email: string | null;
          telefon: string | null;
          naslov: string | null;
          posta: string | null;
          davcna_stevilka: string | null;
          iban: string | null;
          banka: string | null;
          bic: string | null;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["klubi"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["klubi"]["Insert"]>;
      };
      profili: {
        Row: {
          id: string;
          klub_id: string | null;
          ime: string | null;
          priimek: string | null;
          telefon: string | null;
          vloga: string;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["profili"]["Row"], "created_at">;
        Update: Partial<Database["public"]["Tables"]["profili"]["Insert"]>;
      };
      selekcije: {
        Row: {
          id: string;
          klub_id: string;
          ime: string;
          trener: string | null;
          termin: string | null;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["selekcije"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["selekcije"]["Insert"]>;
      };
      tipi_clanarin: {
        Row: {
          id: string;
          klub_id: string;
          ime: string;
          cena: number;
          obdobje: "mesecno" | "dvomesecno" | "letno" | "polletno";
          opis: string | null;
          /** Samodejno obračunavanje ponavljajoče se članarine. */
          samodejno: boolean;
          /** Dan v mesecu (1–28), ko se članarina obračuna. */
          dan_v_mesecu: number;
          /** Mesec (1–12) za letne/polletne članarine. */
          mesec_v_letu: number;
          /** Dni do zapadlosti novo ustvarjenega plačila. */
          rok_dni: number;
          /** Ali se ob obračunu pošlje e-pošta z UPN QR kodo. */
          poslji_email: boolean;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["tipi_clanarin"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["tipi_clanarin"]["Insert"]>;
      };
      clani: {
        Row: {
          id: string;
          klub_id: string;
          selekcija_id: string | null;
          tip_clanarine_id: string | null;
          ime: string;
          priimek: string;
          email: string | null;
          telefon: string | null;
          datum_rojstva: string | null;
          status: "aktiven" | "neaktiven" | "v_mirovanju";
          datum_vpisa: string;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["clani"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["clani"]["Insert"]>;
      };
      placila: {
        Row: {
          id: string;
          clan_id: string;
          klub_id: string;
          znesek: number;
          namen: string | null;
          sklic: string | null;
          datum_placila: string | null;
          datum_zapadlosti: string | null;
          status: "placano" | "neplacano" | "delno" | "zapadlo";
          /** Zaporedna številka — osnova za samodejni sklic "SI00 <stevilka>". */
          stevilka: number;
          /** Kdaj je bil članu nazadnje poslan UPN nalog po e-pošti. */
          upn_poslan_at: string | null;
          /** Tip članarine, iz katerega je nastalo samodejno plačilo. */
          tip_clanarine_id: string | null;
          /** Oznaka obdobja pri ponavljajočih članarinah: 2026-09 / 2026-H1 / 2026. */
          obdobje: string | null;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["placila"]["Row"], "id" | "created_at" | "stevilka" | "upn_poslan_at"> &
          Partial<Pick<Database["public"]["Tables"]["placila"]["Row"], "upn_poslan_at">>;
        Update: Partial<Database["public"]["Tables"]["placila"]["Insert"]>;
      };
    };
  };
}

// Convenience types
export type Klub = Database["public"]["Tables"]["klubi"]["Row"];
export type Profil = Database["public"]["Tables"]["profili"]["Row"];
export type Selekcija = Database["public"]["Tables"]["selekcije"]["Row"];
export type TipClanarine = Database["public"]["Tables"]["tipi_clanarin"]["Row"];
export type Clan = Database["public"]["Tables"]["clani"]["Row"];
export type Placilo = Database["public"]["Tables"]["placila"]["Row"];

export type ClanZJoini = Clan & {
  selekcije: Pick<Selekcija, "ime"> | null;
  tipi_clanarin: Pick<TipClanarine, "ime" | "cena"> | null;
};

export type PlaciloZJoini = Placilo & {
  clani: Pick<Clan, "ime" | "priimek"> | null;
};
