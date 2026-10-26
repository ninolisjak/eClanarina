import { unstable_cache } from "next/cache";
import { createAdminClient } from "./admin";

// ---------------------------------------------------------------------------
// Cache tag helpers
// ---------------------------------------------------------------------------

export const klubTag = (klubId: string) => `klub-${klubId}`;
export const claniTag = (klubId: string) => `clani-${klubId}`;
export const placilaTag = (klubId: string) => `placila-${klubId}`;
export const selekcijeTag = (klubId: string) => `selekcije-${klubId}`;
export const tipiTag = (klubId: string) => `tipi-${klubId}`;

// ---------------------------------------------------------------------------
// Cached fetchers
// ---------------------------------------------------------------------------

export function getCachedKlub(klubId: string) {
  return unstable_cache(
    async () => {
      const supabase = createAdminClient();
      const { data } = await supabase
        .from("klubi")
        .select("*")
        .eq("id", klubId)
        .maybeSingle();
      return data;
    },
    [`klub-${klubId}`],
    { tags: [klubTag(klubId)], revalidate: 300 },
  )();
}

export function getCachedKlubColors(klubId: string) {
  return unstable_cache(
    async () => {
      const supabase = createAdminClient();
      const { data } = await supabase
        .from("klubi")
        .select("barva_primary, barva_secondary")
        .eq("id", klubId)
        .maybeSingle();
      return data;
    },
    [`klub-colors-${klubId}`],
    { tags: [klubTag(klubId)], revalidate: 300 },
  )();
}

export function getCachedKlubInfo(klubId: string) {
  return unstable_cache(
    async () => {
      const supabase = createAdminClient();
      const { data } = await supabase
        .from("klubi")
        .select("ime, iban, naslov, posta")
        .eq("id", klubId)
        .maybeSingle();
      return data;
    },
    [`klub-info-${klubId}`],
    { tags: [klubTag(klubId)], revalidate: 300 },
  )();
}

export function getCachedClani(klubId: string) {
  return unstable_cache(
    async () => {
      const supabase = createAdminClient();
      const { data } = await supabase
        .from("clani")
        .select(
          "id, ime, priimek, email, telefon, datum_rojstva, status, datum_vpisa, selekcija_id, tip_clanarine_id, user_id, meseci_clanarine, clanarina_pavzirana, clanarina_pavza_do, clanarina_pavza_opomba, selekcije(ime), tipi_clanarin(ime, cena)",
        )
        .eq("klub_id", klubId)
        .order("priimek");
      return data ?? [];
    },
    [`clani-${klubId}`],
    { tags: [claniTag(klubId)], revalidate: 60 },
  )();
}

export function getCachedClaniSimple(klubId: string) {
  return unstable_cache(
    async () => {
      const supabase = createAdminClient();
      const { data } = await supabase
        .from("clani")
        .select("id, ime, priimek, email, status, selekcije(ime)")
        .eq("klub_id", klubId);
      return data ?? [];
    },
    [`clani-simple-${klubId}`],
    { tags: [claniTag(klubId)], revalidate: 60 },
  )();
}

export function getCachedClaniForPlacila(klubId: string) {
  return unstable_cache(
    async () => {
      const supabase = createAdminClient();
      const { data } = await supabase
        .from("clani")
        .select("id, ime, priimek, status, tip_clanarine_id, selekcija_id")
        .eq("klub_id", klubId)
        .order("priimek");
      return data ?? [];
    },
    [`clani-placila-${klubId}`],
    { tags: [claniTag(klubId)], revalidate: 60 },
  )();
}

export function getCachedPlacila(klubId: string) {
  return unstable_cache(
    async () => {
      const supabase = createAdminClient();
      const { data } = await supabase
        .from("placila")
        .select(
          "id, znesek, namen, sklic, datum_placila, datum_zapadlosti, status, upn_poslan_at, clani(ime, priimek, email, selekcija_id)",
        )
        .eq("klub_id", klubId)
        .order("datum_zapadlosti", { ascending: false });
      return data ?? [];
    },
    [`placila-${klubId}`],
    { tags: [placilaTag(klubId)], revalidate: 60 },
  )();
}

export function getCachedPlacilaSimple(klubId: string) {
  return unstable_cache(
    async () => {
      const supabase = createAdminClient();
      const { data } = await supabase
        .from("placila")
        .select("id, znesek, namen, datum_zapadlosti, status, clani(ime, priimek)")
        .eq("klub_id", klubId)
        .order("created_at", { ascending: false });
      return data ?? [];
    },
    [`placila-simple-${klubId}`],
    { tags: [placilaTag(klubId)], revalidate: 60 },
  )();
}

export function getCachedSelekcije(klubId: string) {
  return unstable_cache(
    async () => {
      const supabase = createAdminClient();
      const { data } = await supabase
        .from("selekcije")
        .select("id, ime, trener, termin, trener_id, clani(count)")
        .eq("klub_id", klubId)
        .order("ime");
      return data ?? [];
    },
    [`selekcije-${klubId}`],
    { tags: [selekcijeTag(klubId)], revalidate: 120 },
  )();
}

export function getCachedSelekcijeOptions(klubId: string) {
  return unstable_cache(
    async () => {
      const supabase = createAdminClient();
      const { data } = await supabase
        .from("selekcije")
        .select("id, ime")
        .eq("klub_id", klubId)
        .order("ime");
      return data ?? [];
    },
    [`selekcije-options-${klubId}`],
    { tags: [selekcijeTag(klubId)], revalidate: 120 },
  )();
}

export function getCachedTipiClanarin(klubId: string) {
  return unstable_cache(
    async () => {
      const supabase = createAdminClient();
      const { data } = await supabase
        .from("tipi_clanarin")
        .select("id, ime, cena, obdobje, opis, samodejno, dan_v_mesecu, mesec_v_letu, rok_dni, poslji_email, meseci")
        .eq("klub_id", klubId)
        .order("ime");
      return data ?? [];
    },
    [`tipi-${klubId}`],
    { tags: [tipiTag(klubId)], revalidate: 300 },
  )();
}

export function getCachedTipiOptions(klubId: string) {
  return unstable_cache(
    async () => {
      const supabase = createAdminClient();
      const { data } = await supabase
        .from("tipi_clanarin")
        .select("id, ime")
        .eq("klub_id", klubId)
        .order("ime");
      return data ?? [];
    },
    [`tipi-options-${klubId}`],
    { tags: [tipiTag(klubId)], revalidate: 300 },
  )();
}

export function getCachedTipiForPlacila(klubId: string) {
  return unstable_cache(
    async () => {
      const supabase = createAdminClient();
      const { data } = await supabase
        .from("tipi_clanarin")
        .select("id, ime, cena")
        .eq("klub_id", klubId);
      return data ?? [];
    },
    [`tipi-placila-${klubId}`],
    { tags: [tipiTag(klubId)], revalidate: 300 },
  )();
}

export function getCachedTrenerji(klubId: string) {
  return unstable_cache(
    async () => {
      const supabase = createAdminClient();
      const { data } = await supabase
        .from("profili")
        .select("id, ime, priimek")
        .eq("klub_id", klubId)
        .eq("vloga", "trener");
      return data ?? [];
    },
    [`trenerji-${klubId}`],
    // trenerji change rarely; invalidated via klub tag when staff is edited
    { tags: [klubTag(klubId)], revalidate: 300 },
  )();
}
