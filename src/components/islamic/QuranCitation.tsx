"use client";

import { cn } from "@/lib/utils";
import { BookOpen } from "lucide-react";

interface QuranCitationProps {
  surah: string;
  verse: string;
  arabicText?: string;
  translation: string;
  className?: string;
}

export function QuranCitation({
  surah,
  verse,
  arabicText,
  translation,
  className,
}: QuranCitationProps) {
  return (
    <div
      className={cn(
        "p-4 rounded-lg bg-gradient-to-br from-emerald-50 to-green-50 border border-emerald-200",
        className
      )}
    >
      <div className="flex items-center gap-2 mb-2">
        <BookOpen className="h-4 w-4 text-emerald-600" />
        <span className="text-sm font-medium text-emerald-700">
          Quran • {surah}, {verse}
        </span>
      </div>
      {arabicText && (
        <p
          className="text-right text-xl leading-loose text-emerald-900 mb-2 font-arabic"
          dir="rtl"
        >
          {arabicText}
        </p>
      )}
      <p className="text-gray-700 italic">{translation}</p>
    </div>
  );
}

interface HadithCitationProps {
  book: string;
  hadithNo: string;
  grade?: string;
  narrator?: string;
  text: string;
  className?: string;
}

export function HadithCitation({
  book,
  hadithNo,
  grade,
  narrator,
  text,
  className,
}: HadithCitationProps) {
  return (
    <div
      className={cn(
        "p-4 rounded-lg bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-amber-700">
            {book}, Hadith #{hadithNo}
          </span>
        </div>
        {grade && (
          <span
            className={cn(
              "px-2 py-0.5 text-xs rounded-full font-medium",
              grade === "SAHIH" && "bg-green-100 text-green-700",
              grade === "HASAN" && "bg-blue-100 text-blue-700",
              grade === "DAIF" && "bg-amber-100 text-amber-700",
              grade === "MAWDU" && "bg-red-100 text-red-700"
            )}
          >
            {grade}
          </span>
        )}
      </div>
      {narrator && (
        <p className="text-xs text-amber-600 mb-1">Narrated by {narrator}</p>
      )}
      <p className="text-gray-700">{text}</p>
    </div>
  );
}
