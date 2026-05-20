"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  size?: "md" | "lg";
}

export default function Modal({ open, onClose, title, description, children, size = "md" }: Props) {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (open) {
      document.addEventListener("keydown", handleEsc);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  const maxW = size === "lg" ? "max-w-3xl" : "max-w-xl";

  return (
    <div
      className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4
                 bg-dc-950/70 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <div
        className={`card w-full ${maxW} max-h-[90vh] overflow-y-auto my-8`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-5
                        border-b border-navy-100 dark:border-dc-900
                        sticky top-0 z-10 rounded-t-2xl
                        bg-white dark:bg-dc-500">
          <div>
            <h2 className="text-xl font-bold text-navy-900 dark:text-dc-50">{title}</h2>
            {description && (
              <p className="text-sm text-navy-500 dark:text-dc-100 mt-1">{description}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg transition shrink-0
                       hover:bg-navy-100 text-navy-500
                       dark:hover:bg-dc-400 dark:text-dc-100"
            aria-label="Zapri"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
