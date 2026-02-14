"use client";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export type Language = "EN" | "UR";

interface LanguageToggleProps {
  value: Language;
  onChange: (lang: Language) => void;
  className?: string;
}

export function LanguageToggle({ value, onChange, className }: LanguageToggleProps) {
  return (
    <div
      className={cn(
        "relative inline-flex items-center p-1 rounded-lg bg-gray-100",
        className
      )}
    >
      {(["EN", "UR"] as Language[]).map((lang) => (
        <button
          key={lang}
          onClick={() => onChange(lang)}
          className={cn(
            "relative z-10 px-4 py-1.5 text-sm font-medium transition-colors",
            value === lang ? "text-white" : "text-gray-600 hover:text-gray-900"
          )}
          aria-pressed={value === lang}
        >
          {lang === "EN" ? "English" : "اردو"}
        </button>
      ))}
      <motion.div
        className="absolute left-1 top-1 bottom-1 bg-primary rounded-md"
        initial={false}
        animate={{
          x: value === "EN" ? 0 : "100%",
          width: "calc(50% - 0.25rem)",
        }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      />
    </div>
  );
}
