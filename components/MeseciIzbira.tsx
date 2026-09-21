"use client";

/** Kratice mesecev za gumbe. */
export const MESECI_KRATKO = [
  "jan", "feb", "mar", "apr", "maj", "jun",
  "jul", "avg", "sep", "okt", "nov", "dec",
];

export const VSI_MESECI = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

/** Pogoste sezone slovenskih športnih klubov. */
const PREDLOGE: { label: string; meseci: number[] }[] = [
  { label: "Vsi meseci", meseci: VSI_MESECI },
  { label: "Sezona (sep–jun)", meseci: [9, 10, 11, 12, 1, 2, 3, 4, 5, 6] },
  { label: "Brez poletja (sep–maj)", meseci: [9, 10, 11, 12, 1, 2, 3, 4, 5] },
];

function enako(a: number[], b: number[]): boolean {
  if (a.length !== b.length) return false;
  const x = [...a].sort((p, q) => p - q);
  const y = [...b].sort((p, q) => p - q);
  return x.every((v, i) => v === y[i]);
}

/** Berljiv povzetek izbranih mesecev, npr. "sep, okt, nov … (10 mesecev)". */
export function opisMesecev(meseci: number[]): string {
  if (meseci.length === 0 || meseci.length === 12) return "vse leto (12 mesecev)";
  const urejeni = [...meseci].sort((a, b) => a - b);
  const imena = urejeni.map((m) => MESECI_KRATKO[m - 1]);
  const prikaz = imena.length > 4 ? `${imena.slice(0, 4).join(", ")}…` : imena.join(", ");
  return `${prikaz} (${meseci.length} ${meseci.length === 1 ? "mesec" : meseci.length === 2 ? "meseca" : meseci.length <= 4 ? "meseci" : "mesecev"})`;
}

interface Props {
  vrednost: number[];
  onChange: (meseci: number[]) => void;
  /** Skrije hitre predloge (npr. v ozkem modalu). */
  brezPredlog?: boolean;
}

export default function MeseciIzbira({ vrednost, onChange, brezPredlog }: Props) {
  const preklopi = (m: number) => {
    onChange(vrednost.includes(m) ? vrednost.filter((x) => x !== m).sort((a, b) => a - b) : [...vrednost, m].sort((a, b) => a - b));
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
        {MESECI_KRATKO.map((ime, i) => {
          const m = i + 1;
          const izbran = vrednost.includes(m);
          return (
            <button
              key={ime}
              type="button"
              onClick={() => preklopi(m)}
              aria-pressed={izbran}
              className={`px-2 py-2 rounded-lg text-sm font-medium border-2 transition ${
                izbran
                  ? "border-brand-500 bg-brand-50 text-brand-700 dark:bg-dg-900/40 dark:text-dg-300 dark:border-dg-700"
                  : "border-navy-200 text-navy-500 hover:border-brand-300 dark:border-dc-900 dark:text-dc-300 dark:hover:border-dg-700/60"
              }`}
            >
              {ime}
            </button>
          );
        })}
      </div>

      {!brezPredlog && (
        <div className="flex flex-wrap gap-2">
          {PREDLOGE.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => onChange(p.meseci)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition ${
                enako(vrednost, p.meseci)
                  ? "border-brand-400 bg-brand-50 text-brand-700 dark:bg-dg-900/30 dark:text-dg-300 dark:border-dg-700/60"
                  : "border-navy-200 text-navy-600 hover:bg-navy-50 dark:border-dc-900 dark:text-dc-200 dark:hover:bg-dc-600/50"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      )}

      {vrednost.length === 0 && (
        <p className="text-sm text-amber-700 dark:text-amber-300">
          Izbran ni noben mesec — članarina se ne bo obračunala nikoli.
        </p>
      )}
    </div>
  );
}
