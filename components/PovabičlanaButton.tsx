"use client";

import { useState } from "react";
import { Mail, Loader2, CheckCircle2 } from "lucide-react";

interface Props {
  clanId: string;
  email: string | null;
  userIdLinked: boolean;
}

export default function PovabicClanaButton({ clanId, email, userIdLinked }: Props) {
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  if (!email) return null;
  if (userIdLinked) {
    return (
      <span title="Že povabljen" className="p-2 rounded-lg text-emerald-500 dark:text-emerald-400 cursor-default">
        <CheckCircle2 className="w-4 h-4" />
      </span>
    );
  }

  const povabi = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (status === "loading" || status === "done") return;
    setStatus("loading");

    const res = await fetch("/api/portal/povabi", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clan_id: clanId }),
    });
    const json = await res.json();

    if (res.ok) {
      setStatus("done");
      setMessage("Vabilo poslano!");
    } else {
      setStatus("error");
      setMessage(json.error ?? "Napaka");
      setTimeout(() => setStatus("idle"), 3000);
    }
  };

  if (status === "done") {
    return (
      <span className="p-2 rounded-lg text-emerald-600 dark:text-emerald-400 flex items-center gap-1 text-xs font-medium">
        <CheckCircle2 className="w-4 h-4" /> {message}
      </span>
    );
  }

  if (status === "error") {
    return (
      <span className="p-2 rounded-lg text-rose-600 dark:text-rose-400 text-xs font-medium">
        {message}
      </span>
    );
  }

  return (
    <button
      onClick={povabi}
      title="Pošlji vabilo za portal"
      disabled={status === "loading"}
      className="p-2 rounded-lg transition
                 text-navy-400 hover:text-brand-600 hover:bg-navy-100
                 dark:text-dc-200 dark:hover:text-brand-400 dark:hover:bg-dc-400
                 disabled:opacity-50"
    >
      {status === "loading"
        ? <Loader2 className="w-4 h-4 animate-spin" />
        : <Mail className="w-4 h-4" />
      }
    </button>
  );
}
