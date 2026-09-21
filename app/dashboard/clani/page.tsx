import { getKlubId } from "@/lib/supabase/queries";
import { zahtevaj } from "@/lib/auth/guard";
import { getCachedClani, getCachedSelekcijeOptions, getCachedTipiOptions } from "@/lib/supabase/cache";
import PageHeader from "@/components/PageHeader";
import AddClanModal from "@/components/AddClanModal";
import ClaniTable from "@/components/ClaniTable";
import ClaniExportButton from "@/components/ClaniExportButton";
import ClaniImportButton from "@/components/ClaniImportButton";
import { Users } from "lucide-react";

export default async function ClaniPage() {
  const { dovoljenja: perms } = await zahtevaj((d) => d.clani !== false);
  const lahkoUreja = perms.clani === "uredi";
  const klubId = await getKlubId();

  type ClanRow = {
    id: string; ime: string; priimek: string; email: string | null;
    telefon: string | null; datum_rojstva: string | null; status: string;
    datum_vpisa: string; selekcija_id: string | null; tip_clanarine_id: string | null;
    user_id: string | null;
    meseci_clanarine: number[] | null;
    clanarina_pavzirana: boolean | null;
    clanarina_pavza_do: string | null;
    clanarina_pavza_opomba: string | null;
    selekcije: { ime: string } | null;
    tipi_clanarin: { ime: string; cena: number } | null;
  };

  type OptionRow = { id: string; ime: string };

  const [claniRaw, selekcijeRaw, tipiRaw] = await Promise.all([
    getCachedClani(klubId),
    getCachedSelekcijeOptions(klubId),
    getCachedTipiOptions(klubId),
  ]);

  const seznam = (claniRaw ?? []) as unknown as ClanRow[];
  const selekcije = (selekcijeRaw ?? []) as unknown as OptionRow[];
  const tipi = (tipiRaw ?? []) as unknown as OptionRow[];

  return (
    <div className="max-w-6xl mx-auto">
      <PageHeader
        title="Člani"
        description="Vsi člani vašega kluba na enem mestu."
        actions={
          <>
            <ClaniExportButton seznam={seznam} />
            {lahkoUreja && <ClaniImportButton />}
            {lahkoUreja && <AddClanModal klubId={klubId} selekcije={selekcije} tipi={tipi} />}
          </>
        }
      />

      {seznam.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="flex justify-center mb-4"><Users className="w-12 h-12 text-slate-300 dark:text-slate-600" /></div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Še ni članov</h2>
          <p className="text-base text-slate-500 dark:text-slate-400 mb-2">
            {lahkoUreja
              ? "Začnite z ročnim vnosom ali uvozite obstoječi seznam iz Excela."
              : "V vaših selekcijah še ni članov."}
          </p>
          {lahkoUreja && (
            <p className="text-sm text-slate-400 dark:text-slate-500 mb-6">
              Za uvoz pripravite datoteko .xlsx s stolpci Ime, Priimek, Email, Telefon in Status.
            </p>
          )}
          {lahkoUreja && (
            <div className="flex flex-wrap justify-center gap-3">
              <AddClanModal klubId={klubId} selekcije={selekcije} tipi={tipi} />
              <ClaniImportButton />
            </div>
          )}
        </div>
      ) : (
        <ClaniTable seznam={seznam} selekcije={selekcije} tipi={tipi} lahkoUreja={lahkoUreja} />
      )}
    </div>
  );
}
