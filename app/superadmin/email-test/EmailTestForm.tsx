"use client";

import { useFormState, useFormStatus } from "react-dom";
import { sendTestEmail } from "@/app/actions/superadmin";

const initialState = null;

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-primary">
      {pending ? "Pošiljanje..." : "Pošlji test email"}
    </button>
  );
}

export default function EmailTestForm() {
  const [state, action] = useFormState(sendTestEmail, initialState);

  return (
    <form action={action} className="space-y-4 max-w-md">
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
          Prejemnik
        </label>
        <input
          type="email"
          name="to"
          required
          placeholder="test@example.com"
          className="input w-full"
        />
      </div>

      <SubmitButton />

      {state && (
        <div
          className={`px-4 py-3 rounded-xl text-sm border ${
            state.ok
              ? "bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-900/20 dark:border-emerald-700/40 dark:text-emerald-300"
              : "bg-rose-50 border-rose-200 text-rose-700 dark:bg-rose-900/20 dark:border-rose-700/40 dark:text-rose-300"
          }`}
        >
          {state.ok ? "✓ Email uspešno poslan!" : `✗ Napaka: ${state.error}`}
        </div>
      )}
    </form>
  );
}
