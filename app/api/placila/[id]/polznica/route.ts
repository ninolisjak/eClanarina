import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generirajUpnPdf } from "@/lib/upn-pdf";
import { imeDatotekePolznice } from "@/lib/upn-posiljanje";

/**
 * Prenos položnice (UPN nalog kot PDF) za posamezno plačilo.
 *
 * Dostop urejajo RLS pravila: skrbnik/blagajnik vidita plačila svojega kluba,
 * član pa samo svoja. Če uporabnik plačila ne sme videti, poizvedba ne vrne
 * ničesar in odgovorimo s 404.
 */
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Niste prijavljeni." }, { status: 401 });
  }

  const { data: placiloRaw, error } = await supabase
    .from("placila")
    .select("id, znesek, namen, sklic, datum_zapadlosti, klub_id, clani(ime, priimek)")
    .eq("id", params.id)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const placilo = placiloRaw as unknown as {
    id: string; znesek: number; namen: string | null; sklic: string | null;
    datum_zapadlosti: string | null; klub_id: string;
    clani: { ime: string; priimek: string } | null;
  } | null;

  if (!placilo) {
    return NextResponse.json({ error: "Plačilo ni najdeno." }, { status: 404 });
  }

  const { data: klubRaw } = await supabase
    .from("klubi")
    .select("ime, iban, naslov, posta, ddv_zavezanec")
    .eq("id", placilo.klub_id)
    .maybeSingle();

  const klub = klubRaw as { ime: string; iban: string | null; naslov: string | null; posta: string | null; ddv_zavezanec: boolean | null } | null;
  if (!klub?.iban) {
    return NextResponse.json(
      { error: "IBAN kluba ni nastavljen, zato položnice ni mogoče ustvariti." },
      { status: 400 },
    );
  }

  const imeClana = `${placilo.clani?.ime ?? ""} ${placilo.clani?.priimek ?? ""}`.trim();
  const namen = placilo.namen?.trim() || "Članarina";

  let pdf: Buffer;
  try {
    pdf = await generirajUpnPdf({
      imePlacnika: imeClana,
      imePrejemnika: klub.ime,
      ulicaPrejemnika: klub.naslov,
      krajPrejemnika: klub.posta,
      iban: klub.iban,
      znesek: Number(placilo.znesek),
      namen,
      sklic: placilo.sklic,
      rokPlacila: placilo.datum_zapadlosti,
      nagovor: placilo.clani?.ime ?? null,
      ddvZavezanec: klub.ddv_zavezanec ?? false,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Položnice ni bilo mogoče ustvariti." },
      { status: 400 },
    );
  }

  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${imeDatotekePolznice(namen)}"`,
      "Cache-Control": "no-store",
    },
  });
}
