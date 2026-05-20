import PageHeader from "@/components/PageHeader";
import { members, sections } from "@/lib/mockData";
import { Mail, MessageSquare, Send, Users, Clock } from "lucide-react";

const previousMessages = [
  {
    id: 1,
    title: "Opomnik za zapadle članarine",
    recipients: "14 prejemnikov",
    type: "Email",
    when: "Pred 5 urami",
  },
  {
    id: 2,
    title: "Trening v soboto odpovedan",
    recipients: "Vsi člani U13, U15",
    type: "SMS",
    when: "Včeraj",
  },
  {
    id: 3,
    title: "Vabilo na občni zbor 25. 5. 2026",
    recipients: "Vsi člani",
    type: "Email",
    when: "Pred 3 dnevi",
  },
];

export default function SporocilaPage() {
  return (
    <div className="max-w-6xl mx-auto">
      <PageHeader
        title="Sporočila"
        description="Pošljite email ali SMS vsem članom ali izbrani skupini."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Compose */}
        <div className="card p-6 lg:col-span-2">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-5">
            Novo sporočilo
          </h2>

          {/* Channel */}
          <div className="mb-5">
            <label className="block text-base font-semibold mb-2">Način pošiljanja</label>
            <div className="grid grid-cols-2 gap-3">
              <button className="quick-tile border-brand-400 bg-brand-50/50 dark:bg-brand-500/10">
                <div className="p-2.5 rounded-xl bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-300">
                  <Mail className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-lg font-semibold">Email</div>
                  <div className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                    Brezplačno, neomejeno
                  </div>
                </div>
              </button>
              <button className="quick-tile">
                <div className="p-2.5 rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
                  <MessageSquare className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-lg font-semibold">SMS</div>
                  <div className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                    0,06 € / sporočilo
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Recipients */}
          <div className="mb-5">
            <label className="block text-base font-semibold mb-2">Komu</label>
            <select className="input">
              <option>Vsi člani ({members.length})</option>
              <option>Samo aktivni člani</option>
              <option>Člani z dolgom</option>
              {sections.map((s) => (
                <option key={s.id}>
                  {s.ime} ({s.steviloClanov})
                </option>
              ))}
            </select>
          </div>

          {/* Subject */}
          <div className="mb-5">
            <label className="block text-base font-semibold mb-2">Naslov</label>
            <input className="input" placeholder="Npr. Trening v ponedeljek odpovedan" />
          </div>

          {/* Body */}
          <div className="mb-6">
            <label className="block text-base font-semibold mb-2">Sporočilo</label>
            <textarea
              className="input min-h-[160px] resize-y"
              placeholder="Spoštovani člani, …"
            />
            <div className="text-sm text-slate-500 dark:text-slate-400 mt-2">
              Lahko uporabite oznake: <code className="font-mono">{"{ime}"}</code>,{" "}
              <code className="font-mono">{"{priimek}"}</code>,{" "}
              <code className="font-mono">{"{znesek}"}</code>.
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <button className="btn-secondary">Shrani osnutek</button>
            <button className="btn-primary">
              <Send className="w-5 h-5" />
              Pošlji sporočilo
            </button>
          </div>
        </div>

        {/* History */}
        <div className="card p-6">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-5">
            Zadnja sporočila
          </h2>
          <ul className="space-y-4">
            {previousMessages.map((m) => (
              <li
                key={m.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition"
              >
                <div className="flex items-center gap-2 mb-2">
                  {m.type === "Email" ? (
                    <span className="badge badge-info">
                      <Mail className="w-3.5 h-3.5" /> Email
                    </span>
                  ) : (
                    <span className="badge badge-warning">
                      <MessageSquare className="w-3.5 h-3.5" /> SMS
                    </span>
                  )}
                </div>
                <div className="font-semibold text-slate-900 dark:text-white">{m.title}</div>
                <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400 mt-2">
                  <span className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    {m.recipients}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {m.when}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
