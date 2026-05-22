"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export default function PortalOdjavaButton() {
  const router = useRouter();
  const supabase = createClient();

  const odjava = async () => {
    await supabase.auth.signOut();
    router.push("/prijava");
  };

  return (
    <button
      onClick={odjava}
      title="Odjava"
      className="p-2 rounded-lg text-navy-400 hover:text-rose-600 hover:bg-rose-50
                 dark:text-dc-200 dark:hover:text-rose-400 dark:hover:bg-rose-500/10 transition"
    >
      <LogOut className="w-4 h-4" />
    </button>
  );
}
