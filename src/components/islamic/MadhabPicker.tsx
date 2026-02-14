"use client";

import { motion } from "framer-motion";
import { cn, madhabColors, madhabLabel } from "@/lib/utils";

export type Madhab = "HANAFI" | "SHAFII" | "MALIKI" | "HANBALI" | "GENERAL";

interface MadhabPickerProps {
  value: Madhab;
  onChange: (madhab: Madhab) => void;
  className?: string;
}

const madhabs: { id: Madhab; name: string; description: string }[] = [
  { id: "HANAFI", name: "Hanafi", description: "Founded by Imam Abu Hanifa" },
  { id: "SHAFII", name: "Shafi'i", description: "Founded by Imam Al-Shafi'i" },
  { id: "MALIKI", name: "Maliki", description: "Founded by Imam Malik" },
  { id: "HANBALI", name: "Hanbali", description: "Founded by Imam Ahmad ibn Hanbal" },
  { id: "GENERAL", name: "General", description: "All schools perspective" },
];

export function MadhabPicker({ value, onChange, className }: MadhabPickerProps) {
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {madhabs.map((madhab) => (
        <motion.button
          key={madhab.id}
          onClick={() => onChange(madhab.id)}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className={cn(
            "relative px-4 py-2 rounded-full text-sm font-medium transition-all duration-200",
            "border-2 focus:outline-none focus:ring-2 focus:ring-offset-2",
            value === madhab.id
              ? madhabColors(madhab.id)
              : "bg-white border-gray-200 text-gray-600 hover:border-gray-400"
          )}
          aria-pressed={value === madhab.id}
          aria-label={`Select ${madhab.name} school`}
        >
          {madhabLabel(madhab.id)}
          {value === madhab.id && (
            <motion.div
              layoutId="madhab-indicator"
              className="absolute inset-0 rounded-full ring-2 ring-offset-2 ring-current opacity-30"
              transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
            />
          )}
        </motion.button>
      ))}
    </div>
  );
}

interface MadhabBadgeProps {
  madhab: Madhab;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function MadhabBadge({ madhab, className, size = "md" }: MadhabBadgeProps) {
  const sizeClasses = {
    sm: "px-2 py-0.5 text-xs",
    md: "px-3 py-1 text-sm",
    lg: "px-4 py-2 text-base",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full font-medium",
        madhabColors(madhab),
        sizeClasses[size],
        className
      )}
    >
      {madhabLabel(madhab)}
    </span>
  );
}
