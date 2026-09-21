"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { urediClana } from "@/app/actions/claniMutations";
import { UserCog, PauseCircle, CalendarRange } from "lucide-react";
import Modal from "./Modal";
import MeseciIzbira, { VSI_MESECI } from "./MeseciIzbira";

interface Option { id: string; ime: string; }

interface Clan {
  id: string;
  ime: string;
  priimek: string;
  email: string | null;
  telefon: string | null;
  datum_rojstva: string | null;
  status: string;
  selekcija_id: string | null;
  tip_clanarine_id: string | null;
  meseci_clanarine?: number[] | null;
  clanarina_pavzirana?: boolean | null;
  clanarina_pavza_do?: string | null;
  clanarina_pavza_opomba?: string | null;
}

interface Props {
  clan: Clan | null;
  selekcije: Option[];
  tipi: Option[];
  onClose: () => void;
}

export default function EditClanModal({ clan, selekcije, tipi, onClose }: Props) {
  const router = useRouter();
  const [form, setForm] = useState({
    ime: "", priimek: "", email: "", telefon: "",
    datum_rojstva: "", selekcija_id: "", tip_clanarine_id: "", status: "aktiven",
    lastniMeseci: false,
    meseci: VSI_MESECI as number[],
    pavzirana: false,
    pavza_do: "",
    pavza_opomba: "",
  });
  const [loading, setLoading] = useState(false);
  const [napaka, setNapaka] = useState("");

  useEffect(() => {
    if (clan) {
      setForm({
        ime: clan.ime,
        priimek: clan.priimek,
        email: clan.email ?? "",
        telefon: clan.telefon ?? "",
        datum_rojstva: clan.datum_rojstva ?? "",
        selekcija_id: clan.selekcija_id ?? "",
        tip_clanarine_id: clan.tip_clanarine_id ?? "",
        status: clan.status,
        lastniMeseci: !!(clan.meseci_clanarine && clan.meseci_clanarine.length > 0),
        meseci: clan.meseci_clanarine && clan.meseci_clanarine.length > 0
          ? clan.meseci_clanarine
          : (VSI_MESECI as number[]),
        pavzirana: !!clan.clanarina_pavzirana,
        pavza_do: clan.clanarina_pavza_do ?? "",
        pavza_opomba: clan.clanarina_pavza_opomba ?? "",
      });
      setNapaka("");
    }
  }, [clan]);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clan) return;
    setNapaka("");
    setLoading(true);

    const { napaka: error } = await urediClana(clan.id, {
      ime: form.ime,
      priimek: form.priimek,
      email: form.email || null,
      telefon: form.telefon || null,
      datum_rojstva: form.datum_rojstva || null,
      selekcija_id: form.selekcija_id || null,
      tip_clanarine_id: form.tip_clanarine_id || null,
      status: form.status,
      meseci_clanarine: form.lastniMeseci ? form.meseci : null,
      clanarina_pavzirana: form.pavzirana,
      clanarina_pavza_do: form.pavzirana ? (form.pavza_do || null) : null,
      clanarina_pavza_opomba: form.pavzirana ? (form.pavza_opomba.trim() || null) : null,
    });

    setLoading(false);

    if (error) {
      setNapaka("Napaka: " + error);
      return;
    }

    onClose();
    router.refresh();
  };

  return (
    <Modal
      open={!!clan}
      onClose={onClose}
      title="Uredi člana"
      description="Spremenite podatke člana."
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-base font-semibold mb-2">Ime *</label>
            <input required className="input" value={form.ime} onChange={set("ime")} />
          </div>
          <div>
            <label className="block text-base font-semibold mb-2">Priimek *</label>
            <input required className="input" value={form.priimek} onChange={set("priimek")} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-base font-semibold mb-2">Email</label>
            <input type="email" className="input" value={form.email} onChange={set("email")} />
          </div>
          <div>
            <label className="block text-base font-semibold mb-2">Telefon</label>
            <input type="tel" className="input" value={form.telefon} onChange={set("telefon")} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-base font-semibold mb-2">Datum rojstva</label>
            <input type="date" className="input" value={form.datum_rojstva} onChange={set("datum_rojstva")} />
          </div>
          <div>
            <label className="block text-base font-semibold mb-2">Status</label>
            <select className="input" value={form.status} onChange={set("status")}>
              <option value="aktiven">Aktiven</option>
              <option value="v_mirovanju">V mirovanju</option>
              <option value="neaktiven">Neaktiven</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-base font-semibold mb-2">Selekcija</label>
            <select className="input" value={form.selekcija_id} onChange={set("selekcija_id")}>
              <option value="">— brez —</option>
              {selekcije.map((s) => (
                <option key={s.id} value={s.id}>{s.ime}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-base font-semibold mb-2">Tip članarine</label>
            <select className="input" value={form.tip_clanarine_id} onChange={set("tip_clanarine_id")}>
              <option value="">— brez —</option>
              {tipi.map((t) => (
                <option key={t.id} value={t.id}>{t.ime}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Članarina: lastni meseci + pavza */}
        <div className="rounded-xl border border-navy-100 dark:border-dc-900 p-4 space-y-4">
          <div className="flex items-center gap-2">
            <CalendarRange className="w-4 h-4 text-brand-600 dark:text-dg-400" />
            <span className="text-base font-semibold">Članarina</span>
          </div>

          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              className="mt-1 w-4 h-4 accent-brand-500 shrink-0"
              checked={form.lastniMeseci}
              onChange={(e) => setForm((f) => ({ ...f, lastniMeseci: e.target.checked }))}
            />
            <span className="text-sm">
              <span className="font-medium text-navy-900 dark:text-dc-50">Ta član plačuje druge mesece kot ostali</span>
              <span className="block text-navy-500 dark:text-dc-200">
                Brez kljukice velja razpored iz tipa članarine.
              </span>
            </span>
          </label>

          {form.lastniMeseci && (
            <MeseciIzbira
              vrednost={form.meseci}
              onChange={(m) => setForm((f) => ({ ...f, meseci: m }))}
              brezPredlog
            />
          )}

          <div className="border-t border-navy-100 dark:border-dc-900 pt-4">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                className="mt-1 w-4 h-4 accent-amber-500 shrink-0"
                checked={form.pavzirana}
                onChange={(e) => setForm((f) => ({ ...f, pavzirana: e.target.checked }))}
              />
              <span className="text-sm">
                <span className="flex items-center gap-1.5 font-medium text-navy-900 dark:text-dc-50">
                  <PauseCircle className="w-4 h-4" /> Pavziraj članarino
                </span>
                <span className="block text-navy-500 dark:text-dc-200">
                  Članu se članarina ne obračuna (poškodba, daljša odsotnost).
                </span>
              </span>
            </label>

            {form.pavzirana && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                <div>
                  <label className="block text-sm font-semibold mb-2">Pavza do</label>
                  <input
                    type="date"
                    className="input"
                    value={form.pavza_do}
                    onChange={(e) => setForm((f) => ({ ...f, pavza_do: e.target.value }))}
                  />
                  <p className="text-sm text-navy-500 dark:text-dc-200 mt-1">
                    Prazno = do preklica. Po tem datumu se obračun nadaljuje sam.
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Razlog (neobvezno)</label>
                  <input
                    className="input"
                    value={form.pavza_opomba}
                    onChange={(e) => setForm((f) => ({ ...f, pavza_opomba: e.target.value }))}
                    placeholder="npr. poškodba kolena"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {napaka && (
          <div className="bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-xl p-4 text-base text-rose-700 dark:text-rose-300">
            {napaka}
          </div>
        )}

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
          <button type="button" onClick={onClose} className="btn-secondary">Prekliči</button>
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? "Shranjujem…" : (<><UserCog className="w-5 h-5" />Shrani spremembe</>)}
          </button>
        </div>
      </form>
    </Modal>
  );
}
