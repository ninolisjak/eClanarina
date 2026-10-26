"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { dodajTipClanarine, urediTipClanarine, zbrisiTipClanarine } from "@/app/actions/nastavitve";
import { Plus, Pencil, Trash2, Wallet, RefreshCw, Mail, CalendarRange, AlertTriangle } from "lucide-react";
import Modal from "./Modal";
import MeseciIzbira, { VSI_MESECI, opisMesecev } from "./MeseciIzbira";
import { naslednjiObracun, formatDatumSl, uraCronaLjubljana } from "@/lib/urnik-obracuna";

interface Tip {
  id: string;
  ime: string;
  cena: number;
  obdobje: string;
  opis: string | null;
  samodejno?: boolean;
  dan_v_mesecu?: number;
  mesec_v_letu?: number;
  rok_dni?: number;
  poslji_email?: boolean;
  meseci?: number[] | null;
}

interface Props {
  klubId: string;
  tipi: Tip[];
}

const emptyForm = {
  ime: "",
  cena: "",
  obdobje: "mesecno",
  opis: "",
  samodejno: false,
  dan_v_mesecu: 1,
  mesec_v_letu: 9,
  rok_dni: 14,
  poslji_email: true,
  meseci: VSI_MESECI as number[],
};

const obdobjeLabel: Record<string, string> = {
  mesecno: "mesečno",
  dvomesecno: "na 2 meseca",
  polletno: "polletno",
  letno: "letno",
};

const MESECI = [
  "januarja", "februarja", "marca", "aprila", "maja", "junija",
  "julija", "avgusta", "septembra", "oktobra", "novembra", "decembra",
];

const MESECI_KRATKO = ["jan", "feb", "mar", "apr", "maj", "jun", "jul", "avg", "sep", "okt", "nov", "dec"];

function formatEUR(n: number) {
  return new Intl.NumberFormat("sl-SI", { style: "currency", currency: "EUR" }).format(n);
}

/** Človeško berljiv opis, kdaj se članarina samodejno obračuna. */
function opisUrnika(f: typeof emptyForm): string {
  const dan = `${f.dan_v_mesecu}.`;
  if (f.obdobje === "mesecno") return `vsakega ${dan} v mesecu`;
  if (f.obdobje === "letno") return `vsako leto ${dan} ${MESECI[f.mesec_v_letu - 1]}`;
  if (f.obdobje === "dvomesecno") {
    // Začetni mesec in vsak drugi za njim, urejeno po koledarju.
    const meseci = Array.from({ length: 12 }, (_, i) => i + 1)
      .filter((m) => (m - f.mesec_v_letu + 12) % 2 === 0)
      .map((m) => MESECI_KRATKO[m - 1]);
    return `vsaka 2 meseca, ${dan} v mesecu (${meseci.join(", ")})`;
  }
  const drugi = ((f.mesec_v_letu + 5) % 12) + 1;
  return `dvakrat letno — ${dan} ${MESECI[f.mesec_v_letu - 1]} in ${dan} ${MESECI[drugi - 1]}`;
}

export default function TipiClanarinManager({ klubId, tipi }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Tip | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [napaka, setNapaka] = useState("");

  const openNew = () => {
    setEditing(null);
    setForm(emptyForm);
    setNapaka("");
    setOpen(true);
  };

  const openEdit = (t: Tip) => {
    setEditing(t);
    setForm({
      ime: t.ime,
      cena: String(t.cena),
      obdobje: t.obdobje,
      opis: t.opis ?? "",
      samodejno: t.samodejno ?? false,
      dan_v_mesecu: t.dan_v_mesecu ?? 1,
      mesec_v_letu: t.mesec_v_letu ?? 9,
      rok_dni: t.rok_dni ?? 14,
      poslji_email: t.poslji_email ?? true,
      meseci: t.meseci && t.meseci.length > 0 ? t.meseci : (VSI_MESECI as number[]),
    });
    setNapaka("");
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    setEditing(null);
    setNapaka("");
  };

  const set = (k: "ime" | "cena" | "obdobje" | "opis") =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  const setNum = (k: "dan_v_mesecu" | "mesec_v_letu" | "rok_dni") =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [k]: Number(e.target.value) }));

  // Ista funkcija kot v cronu, zato se prikazani datum ujema z dejanskim obračunom.
  const urnikForme = naslednjiObracun({
    obdobje: form.obdobje,
    dan_v_mesecu: form.dan_v_mesecu,
    mesec_v_letu: form.mesec_v_letu,
    meseci: form.obdobje === "mesecno" ? form.meseci : null,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNapaka("");

    const cenaNum = parseFloat(form.cena.replace(",", "."));
    if (isNaN(cenaNum) || cenaNum < 0) {
      setNapaka("Vnesite veljaven znesek.");
      return;
    }

    setLoading(true);
    const payload = {
      ime: form.ime,
      cena: cenaNum,
      obdobje: form.obdobje,
      opis: form.opis || null,
      samodejno: form.samodejno,
      dan_v_mesecu: form.dan_v_mesecu,
      mesec_v_letu: form.mesec_v_letu,
      rok_dni: form.rok_dni,
      poslji_email: form.poslji_email,
      // Izbira mesecev je na voljo samo pri mesečni članarini; drugače bi
      // ostanek prejšnje izbire tiho preskočil obračun.
      meseci: form.obdobje === "mesecno" ? form.meseci : (VSI_MESECI as number[]),
    };
    const { napaka: error } = editing
      ? await urediTipClanarine(editing.id, payload)
      : await dodajTipClanarine(payload);

    setLoading(false);
    if (error) {
      setNapaka("Napaka: " + error);
      return;
    }
    close();
    router.refresh();
  };

  const handleDelete = async (t: Tip) => {
    if (!confirm(`Zbrisati tip "${t.ime}"? Člani s tem tipom bodo ostali brez tipa članarine.`)) return;
    const { napaka: error } = await zbrisiTipClanarine(t.id);
    if (error) {
      alert("Napaka: " + error);
      return;
    }
    router.refresh();
  };

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-xl font-bold text-navy-900 dark:text-dc-50">Tipi članarin</h2>
          <p className="text-sm text-navy-500 dark:text-dc-200 mt-1">
            Vrste članarin in zneski. Vsak tip lahko nastavite na samodejno obračunavanje.
          </p>
        </div>
        <button onClick={openNew} className="btn-primary">
          <Plus className="w-5 h-5" />
          Dodaj tip
        </button>
      </div>

      {tipi.length === 0 ? (
        <div className="text-center py-10 text-navy-500 dark:text-dc-200">
          <Wallet className="w-10 h-10 mx-auto mb-3 opacity-50" />
          <p>Še ni dodanih tipov članarin.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {tipi.map((t) => (
            <div
              key={t.id}
              className="flex items-center gap-4 p-4 rounded-xl border border-navy-100 dark:border-dc-900"
            >
              <div className="p-2.5 rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                <Wallet className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-navy-900 dark:text-dc-50 truncate">{t.ime}</div>
                <div className="text-sm text-navy-500 dark:text-dc-200">
                  {formatEUR(Number(t.cena))} · {obdobjeLabel[t.obdobje] ?? t.obdobje}
                </div>
                {t.obdobje === "mesecno" && t.meseci && t.meseci.length > 0 && t.meseci.length < 12 && (
                  <div className="text-xs text-navy-400 dark:text-dc-300 mt-0.5">
                    Plačuje se {opisMesecev(t.meseci)}
                  </div>
                )}
                {t.samodejno && (
                  <div className="flex items-center gap-1.5 mt-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                    <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">
                      Samodejno {opisUrnika({ ...emptyForm, obdobje: t.obdobje, dan_v_mesecu: t.dan_v_mesecu ?? 1, mesec_v_letu: t.mesec_v_letu ?? 9 })}
                      {t.poslji_email !== false && " + e-pošta"}
                    </span>
                  </div>
                )}
                {t.samodejno && (() => {
                  const { datum } = naslednjiObracun({
                    obdobje: t.obdobje,
                    dan_v_mesecu: t.dan_v_mesecu ?? 1,
                    mesec_v_letu: t.mesec_v_letu ?? 9,
                    meseci: t.meseci,
                  });
                  return (
                    // Datum je odvisen od trenutnega časa, ki se med strežnikom in brskalnikom lahko razlikuje.
                    <div className="text-xs text-navy-500 dark:text-dc-200 mt-0.5" suppressHydrationWarning>
                      {datum ? (
                        <>Naslednji obračun: <strong className="text-navy-700 dark:text-dc-100">{formatDatumSl(datum)}</strong></>
                      ) : (
                        "Ni naslednjega obračuna — izbrani meseci izključujejo vse termine"
                      )}
                    </div>
                  );
                })()}
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => openEdit(t)}
                  className="p-2 rounded-lg text-navy-400 hover:text-brand-600 hover:bg-navy-100 dark:text-dc-200 dark:hover:text-brand-400 dark:hover:bg-dc-400 transition"
                  title="Uredi"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(t)}
                  className="p-2 rounded-lg text-navy-400 hover:text-rose-600 hover:bg-rose-50 dark:text-dc-200 dark:hover:text-rose-300 dark:hover:bg-rose-500/15 transition"
                  title="Zbriši"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={open}
        onClose={close}
        title={editing ? "Uredi tip članarine" : "Nov tip članarine"}
        description="Določite ime, znesek, obdobje in samodejno obračunavanje."
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-base font-semibold mb-2">Ime *</label>
            <input
              required
              className="input"
              value={form.ime}
              onChange={set("ime")}
              placeholder="npr. Mesečna članarina U13"
              autoFocus
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-base font-semibold mb-2">Znesek (€) *</label>
              <input
                required
                type="number"
                step="0.01"
                min="0"
                className="input"
                value={form.cena}
                onChange={set("cena")}
                placeholder="30.00"
              />
            </div>
            <div>
              <label className="block text-base font-semibold mb-2">Obdobje *</label>
              <select className="input" value={form.obdobje} onChange={set("obdobje")}>
                <option value="mesecno">Mesečno</option>
                <option value="dvomesecno">Vsaka 2 meseca</option>
                <option value="polletno">Polletno</option>
                <option value="letno">Letno</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-base font-semibold mb-2">Opis</label>
            <input
              className="input"
              value={form.opis}
              onChange={set("opis")}
              placeholder="Neobvezno"
            />
          </div>

          {/* Meseci plačevanja */}
          {form.obdobje === "mesecno" && (
            <div className="rounded-xl border border-navy-100 dark:border-dc-900 p-4">
              <div className="flex items-center gap-2 mb-1">
                <CalendarRange className="w-4 h-4 text-brand-600 dark:text-dg-400" />
                <span className="text-base font-semibold">Meseci plačevanja</span>
              </div>
              <p className="text-sm text-navy-500 dark:text-dc-200 mb-3">
                Izberite, v katerih mesecih se ta članarina plačuje. Poleti klubi pogosto ne obračunavajo.
              </p>
              <MeseciIzbira
                vrednost={form.meseci}
                onChange={(m) => setForm((f) => ({ ...f, meseci: m }))}
              />
            </div>
          )}

          {/* Samodejno obračunavanje */}
          <div className="rounded-xl border border-navy-100 dark:border-dc-900 p-4 space-y-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <div className="relative">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={form.samodejno}
                  onChange={(e) => setForm((f) => ({ ...f, samodejno: e.target.checked }))}
                />
                <div className="w-11 h-6 bg-slate-200 dark:bg-dc-600 rounded-full peer peer-checked:bg-brand-500 transition-colors" />
                <div className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform peer-checked:translate-x-5" />
              </div>
              <div>
                <div className="font-semibold text-navy-900 dark:text-dc-50">Samodejno obračunavanje</div>
                <div className="text-sm text-navy-500 dark:text-dc-200">
                  Sistem sam ustvari plačilo za vsakega aktivnega člana s tem tipom.
                </div>
              </div>
            </label>

            {form.samodejno && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-semibold mb-2">Dan v mesecu</label>
                    <select className="input" value={form.dan_v_mesecu} onChange={setNum("dan_v_mesecu")}>
                      {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => (
                        <option key={d} value={d}>{d}.</option>
                      ))}
                    </select>
                  </div>

                  {form.obdobje !== "mesecno" && (
                    <div>
                      <label className="block text-sm font-semibold mb-2">
                        {form.obdobje === "letno" ? "Mesec" : "Prvi mesec"}
                      </label>
                      <select className="input" value={form.mesec_v_letu} onChange={setNum("mesec_v_letu")}>
                        {MESECI.map((m, i) => (
                          <option key={m} value={i + 1}>{m.replace(/a$/, "")}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-semibold mb-2">Rok plačila (dni)</label>
                    <input
                      type="number"
                      min={0}
                      max={90}
                      className="input"
                      value={form.rok_dni}
                      onChange={setNum("rok_dni")}
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    className="w-4 h-4 accent-brand-500"
                    checked={form.poslji_email}
                    onChange={(e) => setForm((f) => ({ ...f, poslji_email: e.target.checked }))}
                  />
                  <span className="flex items-center gap-1.5 font-medium text-navy-900 dark:text-dc-50">
                    <Mail className="w-4 h-4" />
                    Članu takoj pošlji e-pošto z UPN QR kodo
                  </span>
                </label>

                <div className="rounded-xl bg-brand-50/70 dark:bg-dg-900/30 border border-brand-100 dark:border-dg-700/30 px-4 py-3 text-sm text-navy-700 dark:text-dc-100">
                  Članarina <strong>{formatEUR(parseFloat(form.cena.replace(",", ".")) || 0)}</strong> se bo obračunala{" "}
                  <strong>{opisUrnika(form)}</strong>, z rokom plačila <strong>{form.rok_dni} dni</strong>.
                  {form.poslji_email
                    ? " Vsak aktivni član s tem tipom bo isti dan prejel e-pošto z UPN QR kodo."
                    : " E-pošta se ne pošlje — plačila boste poslali ročno s strani Plačila."}
                  <div className="mt-2 pt-2 border-t border-brand-100 dark:border-dg-700/30">
                    {urnikForme.datum ? (
                      <>
                        Naslednji obračun: <strong>{formatDatumSl(urnikForme.datum)}</strong> okoli{" "}
                        <strong>{uraCronaLjubljana()}</strong>.
                      </>
                    ) : (
                      "Izbrani meseci plačevanja izključujejo vse termine — članarina se ne bo nikoli obračunala."
                    )}
                  </div>
                </div>

                {urnikForme.danesZamujeno && (
                  <div className="flex gap-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 px-4 py-3 text-sm text-amber-800 dark:text-amber-200">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      Danes je dan obračuna, a samodejni obračun je danes že tekel (ob {uraCronaLjubljana()}).
                      Če ta datum nastavljate šele zdaj, se danes ne bo obračunalo nič. Plačila za to obdobje
                      lahko ustvarite ročno na strani <strong>Plačila → Članarine za vse</strong>.
                    </span>
                  </div>
                )}
              </>
            )}
          </div>

          {napaka && (
            <div className="bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-xl p-4 text-base text-rose-700 dark:text-rose-300">
              {napaka}
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2 border-t border-navy-100 dark:border-dc-900">
            <button type="button" onClick={close} className="btn-secondary">Prekliči</button>
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? "Shranjujem…" : editing ? "Shrani spremembe" : "Ustvari tip"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
