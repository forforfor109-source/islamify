import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function madhabColors(madhab: string): string {
  const colors: Record<string, string> = {
    HANAFI: "bg-[#4F7942] text-white",
    SHAFII: "bg-[#7B4F9E] text-white",
    MALIKI: "bg-[#B8640B] text-white",
    HANBALI: "bg-[#2E6DA4] text-white",
    GENERAL: "bg-[#6B7280] text-white",
  };
  return colors[madhab.toUpperCase()] || colors.GENERAL;
}

export function hadithGradeColors(grade: string): string {
  const colors: Record<string, string> = {
    SAHIH: "bg-green-100 text-green-800 border-green-300",
    HASAN: "bg-blue-100 text-blue-800 border-blue-300",
    DAIF: "bg-amber-100 text-amber-800 border-amber-300",
    MAWDU: "bg-red-100 text-red-800 border-red-300",
    UNKNOWN: "bg-gray-100 text-gray-800 border-gray-300",
  };
  return colors[grade.toUpperCase()] || colors.UNKNOWN;
}

export function madhabLabel(madhab: string): string {
  const labels: Record<string, string> = {
    HANAFI: "Hanafi",
    SHAFII: "Shafi'i",
    MALIKI: "Maliki",
    HANBALI: "Hanbali",
    GENERAL: "General",
  };
  return labels[madhab.toUpperCase()] || labels.GENERAL;
}

export function languageLabel(language: string): string {
  const labels: Record<string, string> = {
    EN: "English",
    UR: "اردو (Urdu)",
  };
  return labels[language.toUpperCase()] || labels.EN;
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + "...";
}

export function formatRating(rating: number): string {
  return rating.toFixed(1);
}
