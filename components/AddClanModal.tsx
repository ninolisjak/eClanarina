"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { UserPlus, X, AlertCircle, ExternalLink } from "lucide-react";
import Link from "next/link";

interface Option { id: string; ime: string; }

interface Props {
  klubId: string;
  selekcije: Option[];
  tipi: Option[];
  defaultSelekcijaId?: string;
}

const empty = {
  ime: "", priimek: "", email: "", telefon: "",
  datum_rojstva: "", selekcija_id: "", tip_clanarine_id: "",
  status: "aktiven" as "aktiven" | "v_mirovanju" | "neaktiven",
};

const STATUS_OPTIONS = [
  { value: "aktiven",     label: "Aktiven" },
  { value: "v_mirovanju", label: "V mirovanju" },
  { value: "neaktiven",   label: "Neaktiven" },
] as const;

function SectionLabel({ children, optional }: { children: React.ReactNode; optional?: boolean }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <span className="text-xs font-semibold uppercase tracking-widest text-navy-400 dark:text-dc-200">
        {children}
      </span>
      {optional && (
        <span className="text-xs text-navy-300 dark:text-dc-300 font-normal normal-case tracking-normal">
          neobvezno
        </span>
      )}
      <div className="flex-1 h-px bg-navy-100 dark:bg-dc-900" />
    </div>
  );
}

function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="block text-sm font-medium text-navy-700 dark:text-dc-100 mb-1.5">
      {children}
      {required && <span className="text-brand-500 ml-0.5">*</span>}
    </label>
  );
}

export default function AddClanModal({ klubId, selekcije, tipi, defaultSelekcijaId }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<typeof empty>({ ...empty, selekcija_id: defaultSelekcijaId ?? "" });
  const [loading, setLoading] = useState(false);
  const [napaka, setNapaka] = useState("");

  const set = (k: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const close = () => {
    setOpen(false);
    setNapaka("");
    setForm({ ...empty, selekcija_id: defaultSelekcijaId ?? "" });
  };

  // ESC to close
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNapaka("");
    setLoading(true);

    const supabase = createClient();
    const { error } = await supabase.from("clani").insert({
      klub_id: klubId,
      ime: form.ime,
      priimek: form.priimek,
      email: form.email || null,
      telefon: form.telefon || null,
      datum_rojstva: form.datum_rojstva || null,
      selekcija_id: form.selekcija_id || null,
      tip_clanarine_id: form.tip_clanarine_id || null,
      status: form.status,
    });

    setLoading(false);
    if (error) { setNapaka("Napaka: " + error.message); return; }
    close();
    router.refresh();
  };

  // Live initials preview
  const inicialke = ((form.ime?.[0] ?? "") + (form.priimek?.[0] ?? "")).toUpperCase();
  const displayName = [form.ime, form.priimek].filter(Boolean).join(" ") || "Nov član";

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-primary">
        <UserPlus className="w-5 h-5" />
        Dodaj člana
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={close}
          />

          {/* Drawer */}
          <div className="relative flex flex-col w-full sm:w-[480px] h-full
                          bg-white dark:bg-dc-600
                          shadow-2xl overflow-hidden">

            {/* Header with live preview */}
            <div className="flex items-center gap-4 px-6 py-5
                            border-b border-navy-100 dark:border-dc-900
                            bg-navy-50 dark:bg-dc-700 shrink-0">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-brand-500 to-brand-700
                              text-white grid place-items-center text-lg font-bold shrink-0">
                {inicialke || <UserPlus className="w-5 h-5 opacity-60" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-base font-semibold text-navy-900 dark:text-dc-50 truncate">
                  {displayName}
                </div>
                <div className="text-sm text-navy-400 dark:text-dc-200">Nov član</div>
              </div>
              <button
                onClick={close}
                className="p-2 rounded-lg text-navy-400 hover:bg-navy-200 dark:text-dc-200 dark:hover:bg-dc-500 transition"
                aria-label="Zapri"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable form body */}
            <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
              <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">

                {/* Ime + Priimek */}
                <div>
                  <SectionLabel>Osebni podatki</SectionLabel>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <FieldLabel required>Ime</FieldLabel>
                      <input
                        required
                        autoFocus
                        className="input"
                        placeholder="npr. Ana"
                        value={form.ime}
                        onChange={set("ime")}
                      />
                    </div>
                    <div>
                      <FieldLabel required>Priimek</FieldLabel>
                      <input
                        required
                        className="input"
                        placeholder="npr. Novak"
                        value={form.priimek}
                        onChange={set("priimek")}
                      />
                    </div>
                  </div>
                  <div className="mt-3">
                    <FieldLabel>Datum rojstva</FieldLabel>
                    <input
                      type="date"
                      className="input"
                      value={form.datum_rojstva}
                      onChange={set("datum_rojstva")}
                    />
                  </div>
                </div>

                {/* Kontakt */}
                <div>
                  <SectionLabel optional>Kontakt</SectionLabel>
                  <div className="space-y-3">
                    <div>
                      <FieldLabel>Email</FieldLabel>
                      <input
                        type="email"
                        className="input"
                        placeholder="primer@email.si"
                        value={form.email}
                        onChange={set("email")}
                      />
                    </div>
                    <div>
                      <FieldLabel>Telefon</FieldLabel>
                      <input
                        type="tel"
                        className="input"
                        placeholder="+386 41 123 456"
                        value={form.telefon}
                        onChange={set("telefon")}
                      />
                    </div>
                  </div>
                </div>

                {/* Članstvo */}
                <div>
                  <SectionLabel>Članstvo</SectionLabel>
                  <div className="space-y-4">

                    {/* Selekcija */}
                    <div>
                      <FieldLabel>Selekcija</FieldLabel>
                      {selekcije.length === 0 ? (
                        <div className="flex items-start gap-2.5 p-3 rounded-xl
                                        bg-navy-50 dark:bg-dc-700
                                        border border-navy-100 dark:border-dc-900 text-sm">
                          <AlertCircle className="w-4 h-4 text-navy-400 dark:text-dc-200 shrink-0 mt-0.5" />
                          <span className="text-navy-500 dark:text-dc-200">
                            Ni selekcij.{" "}
                            <Link
                              href="/dashboard/selekcije"
                              onClick={close}
                              className="text-brand-600 dark:text-brand-400 hover:underline font-medium inline-flex items-center gap-0.5"
                            >
                              Ustvari selekcijo <ExternalLink className="w-3 h-3" />
                            </Link>
                          </span>
                        </div>
                      ) : selekcije.length <= 6 ? (
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setForm(f => ({ ...f, selekcija_id: "" }))}
                            className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition
                              ${form.selekcija_id === ""
                                ? "bg-brand-500 text-white border-brand-500"
                                : "bg-white dark:bg-dc-500 border-navy-200 dark:border-dc-900 text-navy-700 dark:text-dc-100 hover:border-brand-400"
                              }`}
                          >
                            Brez
                          </button>
                          {selekcije.map(s => (
                            <button
                              key={s.id}
                              type="button"
                              onClick={() => setForm(f => ({ ...f, selekcija_id: s.id }))}
                              className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition
                                ${form.selekcija_id === s.id
                                  ? "bg-brand-500 text-white border-brand-500"
                                  : "bg-white dark:bg-dc-500 border-navy-200 dark:border-dc-900 text-navy-700 dark:text-dc-100 hover:border-brand-400"
                                }`}
                            >
                              {s.ime}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <select className="input" value={form.selekcija_id} onChange={set("selekcija_id")}>
                          <option value="">— brez —</option>
                          {selekcije.map(s => <option key={s.id} value={s.id}>{s.ime}</option>)}
                        </select>
                      )}
                    </div>

                    {/* Tip članarine */}
                    <div>
                      <FieldLabel>Tip članarine</FieldLabel>
                      {tipi.length === 0 ? (
                        <div className="flex items-start gap-2.5 p-3 rounded-xl
                                        bg-navy-50 dark:bg-dc-700
                                        border border-navy-100 dark:border-dc-900 text-sm">
                          <AlertCircle className="w-4 h-4 text-navy-400 dark:text-dc-200 shrink-0 mt-0.5" />
                          <span className="text-navy-500 dark:text-dc-200">
                            Ni tipov.{" "}
                            <Link
                              href="/dashboard/nastavitve"
                              onClick={close}
                              className="text-brand-600 dark:text-brand-400 hover:underline font-medium inline-flex items-center gap-0.5"
                            >
                              Dodaj tip članarine <ExternalLink className="w-3 h-3" />
                            </Link>
                          </span>
                        </div>
                      ) : tipi.length <= 6 ? (
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setForm(f => ({ ...f, tip_clanarine_id: "" }))}
                            className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition
                              ${form.tip_clanarine_id === ""
                                ? "bg-brand-500 text-white border-brand-500"
                                : "bg-white dark:bg-dc-500 border-navy-200 dark:border-dc-900 text-navy-700 dark:text-dc-100 hover:border-brand-400"
                              }`}
                          >
                            Brez
                          </button>
                          {tipi.map(t => (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => setForm(f => ({ ...f, tip_clanarine_id: t.id }))}
                              className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition
                                ${form.tip_clanarine_id === t.id
                                  ? "bg-brand-500 text-white border-brand-500"
                                  : "bg-white dark:bg-dc-500 border-navy-200 dark:border-dc-900 text-navy-700 dark:text-dc-100 hover:border-brand-400"
                                }`}
                            >
                              {t.ime}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <select className="input" value={form.tip_clanarine_id} onChange={set("tip_clanarine_id")}>
                          <option value="">— brez —</option>
                          {tipi.map(t => <option key={t.id} value={t.id}>{t.ime}</option>)}
                        </select>
                      )}
                    </div>

                    {/* Status */}
                    <div>
                      <FieldLabel>Status</FieldLabel>
                      <div className="flex rounded-xl border border-navy-200 dark:border-dc-900 overflow-hidden">
                        {STATUS_OPTIONS.map((opt, i) => (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => setForm(f => ({ ...f, status: opt.value }))}
                            className={`flex-1 py-2.5 text-sm font-medium transition
                              ${i > 0 ? "border-l border-navy-200 dark:border-dc-900" : ""}
                              ${form.status === opt.value
                                ? opt.value === "aktiven"
                                  ? "bg-emerald-500 text-white"
                                  : opt.value === "v_mirovanju"
                                  ? "bg-amber-400 text-white"
                                  : "bg-navy-300 text-white dark:bg-dc-400"
                                : "bg-white dark:bg-dc-500 text-navy-600 dark:text-dc-100 hover:bg-navy-50 dark:hover:bg-dc-400"
                              }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sticky footer */}
              <div className="shrink-0 px-6 py-4 border-t border-navy-100 dark:border-dc-900
                              bg-white dark:bg-dc-600">
                {napaka && (
                  <div className="flex items-start gap-2 mb-3 p-3 rounded-xl
                                  bg-rose-50 dark:bg-rose-500/10
                                  border border-rose-200 dark:border-rose-500/30
                                  text-sm text-rose-700 dark:text-rose-300">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    {napaka}
                  </div>
                )}
                <div className="flex gap-3">
                  <button type="button" onClick={close} className="btn-secondary flex-1">
                    Prekliči
                  </button>
                  <button type="submit" disabled={loading} className="btn-primary flex-1">
                    {loading ? "Shranjujem…" : <><UserPlus className="w-4 h-4" /> Dodaj člana</>}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
