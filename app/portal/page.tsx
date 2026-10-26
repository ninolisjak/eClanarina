export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import StatusBadge from "@/components/StatusBadge";
import PortalUpnButton from "@/components/PortalUpnButton";
import { formatDate, formatEUR } from "@/lib/mockData";
import { User, CreditCard, Calendar, Phone, Mail, Hash, Link2 } from "lucide-react";
import PortalUrediProfil from "@/components/PortalUrediProfil";

export default async function PortalPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/prijava");

  // Load member row linked to this auth user
  const { data: clanRaw } = await supabase
    .from("clani")
    .select(`
      id, ime, priimek, email, telefon, datum_rojstva, status, datum_vpisa,
      selekcije(ime),
      tipi_clanarin(ime, cena, obdobje),
      klub_id
    `)
    .eq("user_id", user.id)
    .maybeSingle();

  type ClanRow = {
    id: string; ime: string; priimek: string; email: string | null;
    telefon: string | null; datum_rojstva: string | null; status: string;
    datum_vpisa: string; klub_id: string;
    selekcije: { ime: string } | null;
    tipi_clanarin: { ime: string; cena: number; obdobje: string } | null;
  };

  const clan = clanRaw as ClanRow | null;
  if (!clan) {
    return (
      <div className="card p-12 text-center">
        <div className="flex justify-center mb-4"><Link2 className="w-12 h-12 text-slate-300 dark:text-slate-600" /></div>
        <h2 className="text-xl font-bold text-navy-900 dark:text-dc-50 mb-2">Račun ni povezan</h2>
        <p className="text-base text-navy-500 dark:text-dc-300">
          Vaš račun še ni povezan z nobenim članom. Prosite skrbnika kluba, da vas povabi.
        </p>
      </div>
    );
  }

  // Load club info for UPN QR
  const { data: klubRaw } = await supabase
    .from("klubi")
    .select("ime, iban, naslov, posta")
    .eq("id", clan.klub_id)
    .maybeSingle();
  const klub = (klubRaw ?? { ime: "", iban: null, naslov: null, posta: null }) as {
    ime: string; iban: string | null; naslov: string | null; posta: string | null;
  };

  // Load payments for this member
  const { data: placilaRaw } = await supabase
    .from("placila")
    .select("id, znesek, namen, sklic, datum_placila, datum_zapadlosti, status")
    .eq("clan_id", clan.id)
    .order("datum_zapadlosti", { ascending: false });

  type PlaciloRow = {
    id: string; znesek: number; namen: string | null; sklic: string | null;
    datum_placila: string | null; datum_zapadlosti: string | null; status: string;
  };
  const placila = (placilaRaw ?? []) as PlaciloRow[];
  const odprtaPlacila = placila.filter(p => p.status !== "placano");
  const skupajDolg = odprtaPlacila.reduce((s, p) => s + Number(p.znesek), 0);

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl font-bold text-navy-900 dark:text-dc-50">
          Dober dan, {clan.ime}!
        </h1>
        <p className="text-navy-500 dark:text-dc-300 mt-1">Vaš članski portal</p>
      </div>

      {/* Outstanding balance banner */}
      {odprtaPlacila.length > 0 && (
        <div className="card p-5 bg-amber-50 border-amber-200 dark:bg-amber-500/10 dark:border-amber-500/30">
          <div className="flex items-center gap-3">
            <CreditCard className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
            <div>
              <div className="font-semibold text-amber-800 dark:text-amber-300">
                Odprte obveznosti: {formatEUR(skupajDolg)}
              </div>
              <div className="text-sm text-amber-700 dark:text-amber-400 mt-0.5">
                {odprtaPlacila.length} {odprtaPlacila.length === 1 ? "neporavnano plačilo" : "neporavnanih plačil"} — za plačilo skenirajte UPN QR kodo.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Profile card */}
      <div className="card p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
            <User className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-navy-900 dark:text-dc-50">Moj profil</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <div className="text-sm text-navy-400 dark:text-dc-300 mb-1">Ime in priimek</div>
            <div className="font-semibold text-navy-900 dark:text-dc-50">{clan.ime} {clan.priimek}</div>
          </div>
          <div>
            <div className="text-sm text-navy-400 dark:text-dc-300 mb-1">Status</div>
            <StatusBadge status={clan.status} />
          </div>
          {clan.email && (
            <div>
              <div className="text-sm text-navy-400 dark:text-dc-300 mb-1 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" /> E-pošta
              </div>
              <div className="text-navy-800 dark:text-dc-100">{clan.email}</div>
            </div>
          )}
          {clan.telefon && (
            <div>
              <div className="text-sm text-navy-400 dark:text-dc-300 mb-1 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5" /> Telefon
              </div>
              <div className="text-navy-800 dark:text-dc-100">{clan.telefon}</div>
            </div>
          )}
          {clan.datum_rojstva && (
            <div>
              <div className="text-sm text-navy-400 dark:text-dc-300 mb-1 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" /> Datum rojstva
              </div>
              <div className="text-navy-800 dark:text-dc-100">{formatDate(clan.datum_rojstva)}</div>
            </div>
          )}
          <div>
            <div className="text-sm text-navy-400 dark:text-dc-300 mb-1 flex items-center gap-1.5">
              <Hash className="w-3.5 h-3.5" /> Datum včlanitve
            </div>
            <div className="text-navy-800 dark:text-dc-100">{formatDate(clan.datum_vpisa)}</div>
          </div>
          {clan.selekcije && (
            <div>
              <div className="text-sm text-navy-400 dark:text-dc-300 mb-1">Selekcija</div>
              <div className="text-navy-800 dark:text-dc-100">{clan.selekcije.ime}</div>
            </div>
          )}
          {clan.tipi_clanarin && (
            <div>
              <div className="text-sm text-navy-400 dark:text-dc-300 mb-1">Vrsta članarine</div>
              <div className="text-navy-800 dark:text-dc-100">
                {clan.tipi_clanarin.ime} — {formatEUR(clan.tipi_clanarin.cena)}
                <span className="text-sm text-navy-400 dark:text-dc-300 ml-1">
                  /{clan.tipi_clanarin.obdobje === "mesecno" ? "mes" : clan.tipi_clanarin.obdobje === "dvomesecno" ? "2 mes" : clan.tipi_clanarin.obdobje === "letno" ? "leto" : "polletje"}
                </span>
              </div>
            </div>
          )}
        </div>

        <PortalUrediProfil clanId={clan.id} telefon={clan.telefon} email={clan.email} />
      </div>

      {/* Payments */}
      <div className="card overflow-hidden">
        <div className="flex items-center gap-3 p-6 pb-4">
          <div className="p-2.5 rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
            <CreditCard className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-navy-900 dark:text-dc-50">Moja plačila</h2>
        </div>

        {placila.length === 0 ? (
          <div className="px-6 pb-6 text-navy-500 dark:text-dc-300 text-base">
            Ni evidentiranih plačil.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-navy-50 dark:bg-dc-700">
                <tr>
                  <th className="table-th">Namen</th>
                  <th className="table-th">Znesek</th>
                  <th className="table-th">Rok</th>
                  <th className="table-th">Status</th>
                  <th className="table-th w-10"></th>
                </tr>
              </thead>
              <tbody>
                {placila.map((p) => (
                  <tr key={p.id} className="hover:bg-navy-50 dark:hover:bg-dc-400/40 transition">
                    <td className="table-td">
                      <div className="font-medium text-navy-900 dark:text-dc-50">{p.namen ?? "Članarina"}</div>
                      {p.sklic && <div className="text-xs text-navy-400 dark:text-dc-300 font-mono mt-0.5">Sklic: {p.sklic}</div>}
                    </td>
                    <td className="table-td font-semibold text-navy-900 dark:text-dc-50">
                      {formatEUR(Number(p.znesek))}
                    </td>
                    <td className="table-td text-navy-500 dark:text-dc-200">
                      {p.datum_zapadlosti ? formatDate(p.datum_zapadlosti) : "—"}
                    </td>
                    <td className="table-td">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="table-td">
                      {p.status !== "placano" && (
                        <PortalUpnButton
                          placilo={p}
                          clan={{ ime: clan.ime, priimek: clan.priimek }}
                          klub={klub}
                        />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
