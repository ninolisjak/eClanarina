"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ustvariPlacilaZaVse } from "@/app/actions/placila";
import { Users, CheckCircle2, AlertTriangle } from "lucide-react";
import Modal from "./Modal";

interface Clan { id: string; status?: string; tip_clanarine_id: string | null; }
interface Tip { id: string; ime: string; cena: number; }

interface Props {
  clani: Clan[];
  tipi: Tip[];
  hasIban?: boolean;
  /** Izbrana selekcija s strani Plačila ("brez" = člani brez selekcije); `clani` so že filtrirani. */
  selekcijaId?: string | null;
  selekcijaIme?: string | null;
}

function plusDni(dni: number): string {
  const d = new Date();
  d.setDate(d.getDate() + dni);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export default function BulkPlacilaModal({ clani, tipi, hasIban = true, selekcijaId = null, selekcijaIme = null }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [napaka, setNapaka] = useState("");
  const [rezultat, setRezultat] = useState<{ ustvarjeno: number; preskoceno: number; brezCene: number } | null>(null);
  const [form, setForm] = useState({
    tip_id: "vsi",
    namen: `Članarina ${new Date().getFullYear()}`,
    datum_zapadlosti: plusDni(14),
    samo_aktivni: true,
    znesek: "",
  });

  const predogled = useMemo(() => {
    let pool = clani;
    if (form.samo_aktivni) pool = pool.filter((c) => c.status === "aktiven");
    if (form.tip_id !== "vsi") pool = pool.filter((c) => c.tip_clanarine_id === form.tip_id);
    const zZneskom = form.znesek.trim() !== "";
    const zTipom = pool.filter((c) => !!c.tip_clanarine_id && tipi.some((t) => t.id === c.tip_clanarine_id));
    return { skupaj: pool.length, upravicenih: zZneskom ? pool.length : zTipom.length, brezTipa: zZneskom ? 0 : pool.length - zTipom.length };
  }, [clani, tipi, form]);

  const close = () => {
    setOpen(false);
    setNapaka("");
    setRezultat(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNapaka("");
    setRezultat(null);

    let znesek: number | null = null;
    if (form.znesek.trim() !== "") {
      znesek = parseFloat(form.znesek.replace(",", "."));
      if (isNaN(znesek) || znesek <= 0) { setNapaka("Vnesite veljaven znesek ali pustite polje prazno."); return; }
    }
    if (!form.namen.trim()) { setNapaka("Vnesite namen plačila."); return; }

    setLoading(true);
    const r = await ustvariPlacilaZaVse({
      tip_id: form.tip_id,
      namen: form.namen.trim(),
      datum_zapadlosti: form.datum_zapadlosti || null,
      samo_aktivni: form.samo_aktivni,
      znesek,
      selekcija_id: selekcijaId,
    });
    setLoading(false);
    if (r.napaka) { setNapaka(r.napaka); return; }
    setRezultat({ ustvarjeno: r.ustvarjeno ?? 0, preskoceno: r.preskoceno ?? 0, brezCene: r.brezCene ?? 0 });
    router.refresh();
  };

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-secondary" disabled={clani.length === 0} title="Ustvari plačilo za vse člane naenkrat">
        <Users className="w-5 h-5" />
        {selekcijaIme ? `Članarine — ${selekcijaIme}` : "Članarine za vse"}
      </button>

      <Modal
        open={open}
        onClose={close}
        title={selekcijaIme ? `Članarine — ${selekcijaIme}` : "Članarine za vse člane"}
        description={
          selekcijaIme
            ? "Ustvari po eno plačilo za vsakega člana iz izbrane skupine — znesek se vzame iz njegovega tipa članarine."
            : "Ustvari po eno plačilo za vsakega člana — znesek se vzame iz njegovega tipa članarine."
        }
        size="lg"
      >
        {rezultat ? (
          <div className="space-y-5">
            <div className="flex items-start gap-3 rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 px-4 py-4 text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="text-base">
                <div className="font-semibold">Ustvarjenih {rezultat.ustvarjeno} plačil.</div>
                {rezultat.preskoceno > 0 && (
                  <div className="text-sm mt-1">{rezultat.preskoceno} članov preskočenih — že imajo plačilo z namenom »{form.namen.trim()}«.</div>
                )}
                {rezultat.brezCene > 0 && (
                  <div className="text-sm mt-1">{rezultat.brezCene} članov preskočenih — nimajo dodeljenega tipa članarine (dodelite ga v seznamu članov ali vnesite znesek).</div>
                )}
              </div>
            </div>
            <div className="text-sm text-navy-500 dark:text-dc-200">
              Vsako plačilo ima samodejni sklic (SI00 …). Člane lahko zdaj obvestite z gumbom <strong>Pošlji UPN vsem</strong>.
            </div>
            <div className="flex justify-end pt-2 border-t border-navy-100 dark:border-dc-900">
              <button type="button" onClick={close} className="btn-primary">Zapri</button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {!hasIban && (
              <div className="flex items-center gap-3 rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-300">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  IBAN kluba še ni nastavljen — plačila lahko ustvarite, UPN QR kode pa bodo delovale šele po vnosu IBAN-a.{" "}
                  <a href="/dashboard/nastavitve" className="font-semibold underline hover:no-underline">Nastavitve →</a>
                </span>
              </div>
            )}

            <div>
              <label className="block text-base font-semibold mb-2">Komu</label>
              <select className="input" value={form.tip_id} onChange={(e) => setForm((f) => ({ ...f, tip_id: e.target.value }))}>
                <option value="vsi">
                  {selekcijaIme ? `${selekcijaIme}: vsi člani z dodeljenim tipom članarine` : "Vsi člani z dodeljenim tipom članarine"}
                </option>
                {tipi.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.ime} — {Number(t.cena).toLocaleString("sl-SI", { style: "currency", currency: "EUR" })}
                  </option>
                ))}
              </select>
              <label className="flex items-center gap-2 mt-3 text-sm text-navy-700 dark:text-dc-100">
                <input
                  type="checkbox"
                  checked={form.samo_aktivni}
                  onChange={(e) => setForm((f) => ({ ...f, samo_aktivni: e.target.checked }))}
                  className="w-4 h-4 rounded border-navy-300"
                />
                Samo aktivni člani
              </label>
            </div>

            <div>
              <label className="block text-base font-semibold mb-2">Namen *</label>
              <input
                required
                className="input"
                value={form.namen}
                onChange={(e) => setForm((f) => ({ ...f, namen: e.target.value }))}
                placeholder="npr. Članarina 2026/27"
                maxLength={42}
              />
              <div className="text-sm text-navy-500 dark:text-dc-200 mt-1">
                Člani, ki že imajo plačilo s tem namenom, bodo preskočeni — lahko varno ponovite.
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-base font-semibold mb-2">Datum zapadlosti</label>
                <input type="date" className="input" value={form.datum_zapadlosti} onChange={(e) => setForm((f) => ({ ...f, datum_zapadlosti: e.target.value }))} />
              </div>
              <div>
                <label className="block text-base font-semibold mb-2">Znesek (€)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  className="input"
                  value={form.znesek}
                  onChange={(e) => setForm((f) => ({ ...f, znesek: e.target.value }))}
                  placeholder="po tipu članarine"
                />
                <div className="text-sm text-navy-500 dark:text-dc-200 mt-1">Pustite prazno za ceno iz tipa članarine.</div>
              </div>
            </div>

            <div className="rounded-xl bg-navy-50 dark:bg-dc-600/60 px-4 py-3 text-sm text-navy-700 dark:text-dc-100">
              Ustvarilo se bo <strong>{predogled.upravicenih}</strong> plačil
              {predogled.brezTipa > 0 && <> ({predogled.brezTipa} članov brez tipa članarine bo preskočenih)</>}.
            </div>

            {napaka && (
              <div className="bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-xl p-4 text-base text-rose-700 dark:text-rose-300">
                {napaka}
              </div>
            )}

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2 border-t border-navy-100 dark:border-dc-900">
              <button type="button" onClick={close} className="btn-secondary">Prekliči</button>
              <button type="submit" disabled={loading || predogled.upravicenih === 0} className="btn-primary">
                {loading ? "Ustvarjam…" : (<><Users className="w-5 h-5" />Ustvari {predogled.upravicenih} plačil</>)}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
