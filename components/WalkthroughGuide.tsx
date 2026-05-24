"use client";

import { useState, useEffect, useCallback, useLayoutEffect } from "react";
import { X, ArrowRight, ArrowLeft, Check } from "lucide-react";
import { markTourSeen } from "@/app/actions/markTourSeen";

type Placement = "center" | "right" | "bottom";

interface Step {
  target?: string;
  title: string;
  body: string;
  tips?: string[];
  placement?: Placement;
}

const STEPS: Step[] = [
  {
    title: "Dobrodošli v Klubis! 👋",
    body: "Pokazali vam bomo glavne dele aplikacije in kaj lahko v vsakem počnete. Traja manj kot minuto.",
    placement: "center",
  },
  {
    target: "domov",
    title: "Domov — pregled kluba",
    body: "Vse pomembno na enem mestu: kdo še ni plačal, koliko denarja je že prišlo in opozorila, ki potrebujejo vašo pozornost.",
    tips: [
      "Hitra dejanja: dodaj člana, UPN plačilo, pošlji sporočilo.",
      "Rdeč pas zgoraj se pojavi, ko ima kdo zapadlo plačilo.",
    ],
    placement: "right",
  },
  {
    target: "clani",
    title: "Člani — evidenca",
    body: "Celotna baza članov: dodajanje, urejanje, izbris in razporejanje po selekcijah.",
    tips: [
      "Uvoz iz Excela: pri prehodu iz papirne evidence.",
      "Izvoz v Excel ali PDF za tisk.",
      "Skupinsko urejanje: izberite več članov in jih spremenite hkrati.",
    ],
    placement: "right",
  },
  {
    target: "placila",
    title: "Plačila — denar in UPN",
    body: "Zabeležite vsako prejeto plačilo in spremljajte, kdo dolguje članarino.",
    tips: [
      "UPN QR koda: član jo skenira v mobilni banki — brez tipkanja IBANa.",
      "Vsak član v portalu vidi svoja plačila in QR kodo.",
    ],
    placement: "right",
  },
  {
    target: "sporocila",
    title: "Sporočila — komunikacija",
    body: "Pošljite email obvestilo članom — vsem ali izbrani selekciji.",
    tips: [
      "Filtrirajte po selekciji (npr. samo U13).",
      "Samodejni opomniki za zapadla plačila se nastavijo v Nastavitvah.",
    ],
    placement: "right",
  },
  {
    target: "selekcije",
    title: "Selekcije — skupine članov",
    body: "Razdelite člane v skupine: U13, U15, Veterani… Vsak član pripada eni selekciji.",
    tips: [
      "Vsaki selekciji lahko dodelite trenerja in termin treningov.",
      "Filtrirajte sporočila, izvoze in plačila po selekciji.",
    ],
    placement: "right",
  },
  {
    target: "nastavitve",
    title: "Nastavitve — klub in osebje",
    body: "Tukaj urejate vse, kar se tiče kluba: podatke, TRR, tipe članarin in osebje.",
    tips: [
      "Vpišite TRR — brez tega UPN QR kode ne delujejo.",
      "Povabite trenerja ali blagajnika prek email povabila.",
      "Nastavite samodejne opomnike za zapadla plačila.",
    ],
    placement: "right",
  },
  {
    target: "nastavitve",
    title: "🎨 Barve kluba — vaš stil",
    body: "V Nastavitvah → Barve kluba izberite primarno in sekundarno barvo. Cela aplikacija se obarva po vaših klubskih barvah — gumbi, oznake, gradienti, ikone.",
    tips: [
      "Hitra izbira: 6 pripravljenih barvnih kombinacij.",
      "Po meri: izberite poljubno barvo s color picker-jem ali vpišite hex kodo.",
      "Spremembe veljajo za vse — trenerja, blagajnika, člana v portalu.",
    ],
    placement: "right",
  },
  {
    target: "profil",
    title: "Vaš profil",
    body: "Vaši podatki, varnostne nastavitve in preklop teme.",
    tips: [
      "🌞 / 🌙 Svetli ali temni način se preklaplja v zgornji vrstici.",
      "Odjava in sprememba gesla sta v profilu.",
    ],
    placement: "bottom",
  },
  {
    title: "Pripravljeni ste! 🎉",
    body: "Prvi korak: dodajte nekaj članov in vpišite klubski TRR v Nastavitve. Vodič lahko kadar koli ponovno odprete s klikom na »Vodič po aplikaciji« spodaj v meniju.",
    placement: "center",
  },
];

interface Rect { top: number; left: number; width: number; height: number; }

const PAD = 8;

interface Props {
  seenInDb: boolean;
}

export default function WalkthroughGuide({ seenInDb }: Props) {
  const [active, setActive] = useState(false);
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState<Rect | null>(null);

  const step = STEPS[index];
  const placement: Placement = step?.placement ?? "right";

  const measure = useCallback(() => {
    if (!step?.target) { setRect(null); return; }
    const el = document.querySelector<HTMLElement>(`[data-tour="${step.target}"]`);
    if (!el) { setRect(null); return; }
    const r = el.getBoundingClientRect();
    setRect({ top: r.top, left: r.left, width: r.width, height: r.height });
  }, [step]);

  useLayoutEffect(() => {
    if (!active) return;
    measure();
  }, [active, index, measure]);

  useEffect(() => {
    if (!active) return;
    const onChange = () => measure();
    window.addEventListener("resize", onChange);
    window.addEventListener("scroll", onChange, true);
    return () => {
      window.removeEventListener("resize", onChange);
      window.removeEventListener("scroll", onChange, true);
    };
  }, [active, measure]);

  const start = useCallback(() => { setIndex(0); setActive(true); }, []);

  const finish = useCallback(async () => {
    setActive(false);
    await markTourSeen();
  }, []);

  // Auto-start only if not yet seen in DB
  useEffect(() => {
    if (seenInDb) return;
    const t = setTimeout(start, 600);
    return () => clearTimeout(t);
  }, [seenInDb, start]);

  // Allow re-trigger from the sidebar button (always works regardless of seenInDb)
  useEffect(() => {
    const handler = () => start();
    window.addEventListener("klubis:start-tour", handler);
    return () => window.removeEventListener("klubis:start-tour", handler);
  }, [start]);

  // Esc closes
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") finish(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, finish]);

  if (!active || !step) return null;

  const isFirst = index === 0;
  const isLast = index === STEPS.length - 1;
  const next = () => (isLast ? finish() : setIndex((i) => i + 1));
  const back = () => setIndex((i) => Math.max(0, i - 1));

  const hole = rect
    ? {
        top: rect.top - PAD,
        left: rect.left - PAD,
        width: rect.width + PAD * 2,
        height: rect.height + PAD * 2,
      }
    : null;

  const TT_W = 340;
  let ttStyle: React.CSSProperties = {};
  if (!hole || placement === "center") {
    ttStyle = { top: "50%", left: "50%", transform: "translate(-50%, -50%)" };
  } else if (placement === "bottom") {
    const left = Math.min(Math.max(hole.left, 16), window.innerWidth - TT_W - 16);
    ttStyle = { top: hole.top + hole.height + 14, left };
  } else {
    const top = Math.min(Math.max(hole.top, 16), window.innerHeight - 220);
    ttStyle = { top, left: hole.left + hole.width + 16 };
  }

  return (
    <div className="fixed inset-0 z-[60]">
      {hole ? (
        <div
          className="absolute rounded-xl transition-all duration-300 pointer-events-none ring-2 ring-brand-400"
          style={{
            top: hole.top,
            left: hole.left,
            width: hole.width,
            height: hole.height,
            boxShadow: "0 0 0 9999px rgba(0,0,0,0.65)",
          }}
        />
      ) : (
        <div className="absolute inset-0 bg-black/65" />
      )}

      <div
        className="absolute card p-5 shadow-2xl w-[340px] max-w-[calc(100vw-32px)]"
        style={ttStyle}
        role="dialog"
        aria-modal="true"
      >
        <button
          onClick={finish}
          className="absolute top-3 right-3 p-1.5 rounded-lg text-navy-400 hover:bg-navy-100
                     dark:text-dc-200 dark:hover:bg-dc-400 transition"
          aria-label="Zapri vodič"
        >
          <X className="w-4 h-4" />
        </button>

        <h3 className="text-lg font-bold text-navy-900 dark:text-dc-50 pr-6 mb-1.5">
          {step.title}
        </h3>
        <p className="text-base text-navy-600 dark:text-dc-100 mb-3">{step.body}</p>
        {step.tips && step.tips.length > 0 && (
          <ul className="space-y-1.5 mb-5">
            {step.tips.map((tip, i) => (
              <li key={i} className="flex gap-2 text-sm text-navy-700 dark:text-dc-100">
                <span className="text-brand-500 dark:text-brand-400 mt-0.5 shrink-0">•</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        )}
        {(!step.tips || step.tips.length === 0) && <div className="mb-2" />}

        <div className="flex items-center justify-center gap-1.5 mb-4">
          {STEPS.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all ${
                i === index ? "w-5 bg-brand-500" : "w-1.5 bg-navy-200 dark:bg-dc-400"
              }`}
            />
          ))}
        </div>

        <div className="flex items-center justify-between gap-3">
          <button
            onClick={finish}
            className="text-sm font-medium text-navy-400 hover:text-navy-600 dark:text-dc-200 dark:hover:text-dc-50 transition"
          >
            Preskoči
          </button>
          <div className="flex items-center gap-2">
            {!isFirst && (
              <button onClick={back} className="btn-secondary py-2 px-3 text-sm">
                <ArrowLeft className="w-4 h-4" /> Nazaj
              </button>
            )}
            <button onClick={next} className="btn-primary py-2 px-4 text-sm">
              {isLast ? (<><Check className="w-4 h-4" /> Zaključi</>) : (<>Naprej <ArrowRight className="w-4 h-4" /></>)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
