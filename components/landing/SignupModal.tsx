"use client";

import { useEffect, useState } from "react";
import { X, Mail, User, Building2, Phone, CheckCircle2 } from "lucide-react";

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function SignupModal({ open, onClose }: Props) {
  const [form, setForm] = useState({
    ime: "",
    priimek: "",
    imeKluba: "",
    email: "",
    telefon: "",
    spletnaStran: "",
  });
  const [soglasje, setSoglasje] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) {
      const t = setTimeout(() => {
        setForm({ ime: "", priimek: "", imeKluba: "", email: "", telefon: "", spletnaStran: "" });
        setSoglasje(false);
        setError("");
        setSuccess(false);
        setLoading(false);
      }, 300);
      return () => clearTimeout(t);
    }
  }, [open]);

  const set =
    (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!form.email.includes("@")) {
      setError("Vnesite veljaven email.");
      return;
    }
    if (!form.ime.trim() || !form.priimek.trim() || !form.imeKluba.trim()) {
      setError("Izpolnite vsa obvezna polja.");
      return;
    }
    if (!soglasje) {
      setError("Za nadaljevanje se morate strinjati s pogoji uporabe in politiko zasebnosti.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/leads/prijava", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...form, soglasje }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Napaka pri pošiljanju prijave.");
        setLoading(false);
        return;
      }
      setSuccess(true);
    } catch (err: any) {
      setError(err?.message || "Napaka pri povezavi.");
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      style={{ background: "rgba(15, 23, 42, 0.55)", backdropFilter: "blur(4px)" }}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[480px] bg-white rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        style={{ animation: "modalIn 0.25s ease-out" }}
      >
        <style>{`
          @keyframes modalIn {
            from { opacity: 0; transform: scale(0.95) translateY(8px); }
            to { opacity: 1; transform: scale(1) translateY(0); }
          }
        `}</style>

        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors"
          aria-label="Zapri"
        >
          <X size={18} />
        </button>

        {success ? (
          <div className="p-10 text-center">
            <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-[#f0fdf4] flex items-center justify-center">
              <CheckCircle2 className="w-9 h-9 text-[#16a34a]" />
            </div>
            <h2 className="font-serif text-[24px] text-gray-900 mb-3">Hvala za prijavo!</h2>
            <p className="text-[14px] text-[#475569] leading-[1.7] mb-1">
              Prejeli smo vašo prijavo in jo bomo pregledali v najkrajšem možnem času.
            </p>
            <p className="text-[14px] text-[#475569] leading-[1.7]">
              Po odobritvi vam bomo poslali email s potrditvenim linkom na <strong>{form.email}</strong>.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-7 inline-flex items-center justify-center px-6 py-2.5 rounded-[12px] bg-gray-900 text-white text-[14px] font-semibold hover:bg-gray-800 transition-colors"
            >
              V redu
            </button>
          </div>
        ) : (
          <div className="p-8">
            <p className="text-[11px] font-bold tracking-[0.1em] uppercase text-[#16a34a] mb-2">
              Brezplačna preizkušnja
            </p>
            <h2 className="font-serif text-[26px] text-gray-900 leading-[1.15] mb-2">
              Začnite v 2 minutah
            </h2>
            <p className="text-[13px] text-[#64748b] leading-[1.6] mb-6">
              Izpolnite obrazec — ekipa klubis.si bo prijavo pregledala in vam poslala
              potrditveni link.
            </p>

            <form onSubmit={submit} className="space-y-3.5">
        {/* Past za bote: skrito polje, ki ga človek ne izpolni. */}
        <div aria-hidden="true" className="absolute left-[-9999px] w-px h-px overflow-hidden">
          <label htmlFor="lp-spletna-stran">Spletna stran</label>
          <input
            id="lp-spletna-stran"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={form.spletnaStran}
            onChange={set("spletnaStran")}
          />
        </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-semibold text-gray-700 mb-1.5">
                    Ime <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      className="w-full pl-9 pr-3 py-2.5 text-[14px] rounded-[10px] border border-gray-200 focus:border-[#16a34a] focus:outline-none focus:ring-2 focus:ring-[#16a34a]/10 transition-all"
                      placeholder="Janez"
                      value={form.ime}
                      onChange={set("ime")}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-gray-700 mb-1.5">
                    Priimek <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full px-3 py-2.5 text-[14px] rounded-[10px] border border-gray-200 focus:border-[#16a34a] focus:outline-none focus:ring-2 focus:ring-[#16a34a]/10 transition-all"
                    placeholder="Novak"
                    value={form.priimek}
                    onChange={set("priimek")}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-gray-700 mb-1.5">
                  Ime kluba <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    className="w-full pl-9 pr-3 py-2.5 text-[14px] rounded-[10px] border border-gray-200 focus:border-[#16a34a] focus:outline-none focus:ring-2 focus:ring-[#16a34a]/10 transition-all"
                    placeholder="NK Olimpija mladi"
                    value={form.imeKluba}
                    onChange={set("imeKluba")}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-gray-700 mb-1.5">
                  Email <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    className="w-full pl-9 pr-3 py-2.5 text-[14px] rounded-[10px] border border-gray-200 focus:border-[#16a34a] focus:outline-none focus:ring-2 focus:ring-[#16a34a]/10 transition-all"
                    placeholder="vase@email.si"
                    value={form.email}
                    onChange={set("email")}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-gray-700 mb-1.5">
                  Telefon <span className="text-gray-400 font-normal">(neobvezno)</span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    className="w-full pl-9 pr-3 py-2.5 text-[14px] rounded-[10px] border border-gray-200 focus:border-[#16a34a] focus:outline-none focus:ring-2 focus:ring-[#16a34a]/10 transition-all"
                    placeholder="+386 41 123 456"
                    value={form.telefon}
                    onChange={set("telefon")}
                  />
                </div>
              </div>

              <label className="flex items-start gap-2.5 pt-1">
                <input
                  type="checkbox"
                  checked={soglasje}
                  onChange={(e) => setSoglasje(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded border-gray-300 text-[#16a34a] focus:ring-[#16a34a]/30 shrink-0"
                />
                <span className="text-[12px] text-[#64748b] leading-[1.6]">
                  Strinjam se s{" "}
                  <a href="/pogoji" target="_blank" rel="noopener noreferrer" className="text-[#16a34a] font-semibold hover:underline">
                    pogoji uporabe
                  </a>{" "}
                  in{" "}
                  <a href="/zasebnost" target="_blank" rel="noopener noreferrer" className="text-[#16a34a] font-semibold hover:underline">
                    politiko zasebnosti
                  </a>
                  , vključno s pogodbo o obdelavi osebnih podatkov. <span className="text-rose-500">*</span>
                </span>
              </label>

              {error && (
                <div className="rounded-[10px] bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-[13px] text-rose-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !soglasje}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-[12px] text-[14px] font-semibold text-white transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                style={{
                  background: "#16a34a",
                  boxShadow: "0 4px 16px rgba(22,163,74,0.2)",
                }}
              >
                {loading ? (
                  <>
                    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    Pošiljam…
                  </>
                ) : (
                  "Pošlji prijavo"
                )}
              </button>

              <p className="text-[11px] text-[#94a3b8] text-center leading-[1.5] pt-1">
                S prijavo se strinjate, da vas kontaktiramo glede klubis.si.
              </p>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
