"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export default function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {}
  };

  return (
    <button
      onClick={toggle}
      aria-label={dark ? "Vklopi svetli način" : "Vklopi temni način"}
      title={dark ? "Svetli način" : "Temni način"}
      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-base font-medium transition
                 border border-navy-200 text-navy-700 hover:bg-navy-100
                 dark:border-dc-400/40 dark:text-dc-100 dark:hover:bg-dc-400"
    >
      {dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
      <span className="hidden sm:inline">{dark ? "Svetlo" : "Temno"}</span>
    </button>
  );
}
