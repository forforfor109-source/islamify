"use client";

import { cn, hadithGradeColors } from "@/lib/utils";
import { motion } from "framer-motion";

export type HadithGrade = "SAHIH" | "HASAN" | "DAIF" | "MAWDU" | "UNKNOWN";

interface HadithBadgeProps {
  grade: HadithGrade;
  confidence?: number;
  className?: string;
  size?: "sm" | "md" | "lg";
}

const gradeLabels: Record<HadithGrade, string> = {
  SAHIH: "Sahih (Authentic)",
  HASAN: "Hasan (Good)",
  DAIF: "Da'if (Weak)",
  MAWDU: "Mawdu (Fabricated)",
  UNKNOWN: "Unknown",
};

const gradeDescriptions: Record<HadithGrade, string> = {
  SAHIH: "Chain is complete with trustworthy narrators",
  HASAN: "Chain is acceptable but not as strong as Sahih",
  DAIF: "Issues in chain or text - use with caution",
  MAWDU: "Fabricated - do not attribute to Prophet ﷺ",
  UNKNOWN: "Cannot verify - consult a scholar",
};

export function HadithBadge({ grade, confidence, className, size = "md" }: HadithBadgeProps) {
  const sizeClasses = {
    sm: "px-2 py-1 text-xs",
    md: "px-3 py-1.5 text-sm",
    lg: "px-4 py-2 text-base",
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn("inline-flex flex-col gap-1", className)}
    >
      <span
        className={cn(
          "inline-flex items-center gap-2 rounded-full font-medium border",
          hadithGradeColors(grade),
          sizeClasses[size]
        )}
      >
        <span
          className={cn(
            "h-2 w-2 rounded-full",
            grade === "SAHIH" && "bg-green-600",
            grade === "HASAN" && "bg-blue-600",
            grade === "DAIF" && "bg-amber-600",
            grade === "MAWDU" && "bg-red-600",
            grade === "UNKNOWN" && "bg-gray-600"
          )}
        />
        {gradeLabels[grade]}
      </span>
      {confidence !== undefined && (
        <span className="text-xs text-gray-500">
          Confidence: {Math.round(confidence * 100)}%
        </span>
      )}
    </motion.div>
  );
}

export function HadithGradeCard({ grade, confidence, explanation }: {
  grade: HadithGrade;
  confidence?: number;
  explanation?: string;
}) {
  return (
    <div className="p-4 rounded-lg border bg-white shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <HadithBadge grade={grade} confidence={confidence} size="lg" />
          <p className="mt-2 text-sm text-gray-600">
            {gradeDescriptions[grade]}
          </p>
        </div>
      </div>
      {explanation && (
        <div className="mt-3 pt-3 border-t">
          <p className="text-sm text-gray-700">{explanation}</p>
        </div>
      )}
    </div>
  );
}
