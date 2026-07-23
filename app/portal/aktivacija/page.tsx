"use client";

import { useEffect, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Eye, EyeOff, Loader2, CheckCircle2 } from "lucide-react";

export default function AktivacijaPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [geslo, setGeslo] = useState("");
  const [geslo2, setGeslo2] = useState("");
  const [show, setShow] = useState(false);
  const [napaka, setNapaka] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [tokenReady, setTokenReady] = useState(false);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    // Exchange the invite token from the URL hash for a session
    const hash = window.location.hash;
    const params = new URLSearchParams(hash.replace("#", "?"));
    const accessToken = params.get("access_token");
    const refreshToken = params.get("refresh_token");
    const type = params.get("type");

    if (accessToken && (type === "invite" || type === "recovery")) {
      supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken ?? "" })
        .then(({ data, error }) => {
          if (error || !data.user) {
            setNapaka("Povezava je neveljavna ali je potekla. Prosite skrbnika, da vas povabi znova.");
            return;
          }
          setEmail(data.user.email ?? "");
          setTokenReady(true);
        });
    } else {
      // No token — check if already logged in with clan role
      supabase.auth.getUser().then(({ data }) => {
        if (data.user) {
          setEmail(data.user.email ?? "");
          setTokenReady(true);
        } else {
          setNapaka("Povezava je neveljavna ali je potekla. Prosite skrbnika, da vas povabi znova.");
        }
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNapaka("");

    if (geslo.length < 8) {
      setNapaka("Geslo mora imeti vsaj 8 znakov.");
      return;
    }
    if (geslo !== geslo2) {
      setNapaka("Gesli se ne ujemata.");
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password: geslo });
    if (error) {
      setNapaka(error.message);
      setLoading(false);
      return;
    }

    setDone(true);
    setTimeout(() => router.replace("/portal/dobrodosli"), 1500);
  };

  return (
    <div className="min-h-screen bg-[#0e0e0e] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="flex justify-center mb-8">
          <Image src="/logo.png" alt="klubis" width={36} height={36} />
        </div>

        <div className="bg-[#161616] border border-white/10 rounded-2xl p-8 shadow-xl">
          {done ? (
            <div className="text-center py-4">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-4" />
              <h2 className="text-lg font-bold text-white mb-1">Račun aktiviran!</h2>
              <p className="text-sm text-slate-400">Preusmerjam na portal…</p>
            </div>
          ) : (
            <>
              <h1 className="text-xl font-bold text-white mb-1">Aktivacija računa</h1>
              <p className="text-sm text-slate-400 mb-6">
                {email
                  ? <>Nastavljate geslo za <span className="text-white font-medium">{email}</span></>
                  : "Nalagam…"
                }
              </p>

              {napaka && (
                <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-sm text-red-400">
                  {napaka}
                </div>
              )}

              {tokenReady ? (
                <form onSubmit={submit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1.5">Geslo</label>
                    <div className="relative">
                      <input
                        type={show ? "text" : "password"}
                        value={geslo}
                        onChange={(e) => setGeslo(e.target.value)}
                        placeholder="Vsaj 8 znakov"
                        className="w-full bg-[#111] border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 pr-10"
                        required
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={() => setShow((s) => !s)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                      >
                        {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1.5">Ponovi geslo</label>
                    <input
                      type={show ? "text" : "password"}
                      value={geslo2}
                      onChange={(e) => setGeslo2(e.target.value)}
                      placeholder="Ponovi geslo"
                      className="w-full bg-[#111] border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 rounded-xl font-semibold text-sm bg-emerald-600 hover:bg-emerald-500 text-white disabled:opacity-50 transition flex items-center justify-center gap-2"
                  >
                    {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Aktiviram…</> : "Aktiviraj račun"}
                  </button>
                </form>
              ) : !napaka ? (
                <div className="flex justify-center py-6">
                  <Loader2 className="w-6 h-6 animate-spin text-slate-500" />
                </div>
              ) : null}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
