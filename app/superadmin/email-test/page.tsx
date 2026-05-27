import EmailTestForm from "./EmailTestForm";

export const metadata = { title: "Superadmin — Email test" };

export default function EmailTestPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Email test</h1>
        <p className="mt-1 text-slate-500 dark:text-slate-400">
          Preveri ali SMTP deluje — pošlji testni email na katerikoli naslov.
        </p>
      </div>

      <div className="card p-6">
        <EmailTestForm />
      </div>

      <div className="card p-6 text-sm text-slate-500 dark:text-slate-400 space-y-1">
        <p className="font-medium text-slate-700 dark:text-slate-300">SMTP konfiguracija</p>
        <p>Host: <code className="text-xs bg-navy-100 dark:bg-dc-700 px-1.5 py-0.5 rounded">{process.env.SMTP_HOST ?? "—"}</code></p>
        <p>Port: <code className="text-xs bg-navy-100 dark:bg-dc-700 px-1.5 py-0.5 rounded">{process.env.SMTP_PORT ?? "—"}</code></p>
        <p>User: <code className="text-xs bg-navy-100 dark:bg-dc-700 px-1.5 py-0.5 rounded">{process.env.EMAIL_USER ?? "—"}</code></p>
      </div>
    </div>
  );
}
