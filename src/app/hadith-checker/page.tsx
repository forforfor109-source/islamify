"use client";

import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { HadithBadge, type HadithGrade } from "@/components/islamic";
import {
  ShieldCheck,
  Search,
  RotateCcw,
  AlertTriangle,
  BookOpen,
  User,
  Hash,
  Volume2,
  Info,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface HadithResult {
  grade: HadithGrade;
  confidence: number;
  book: string | null;
  volume: string | null;
  hadithNo: string | null;
  narrator: string | null;
  explanation: string | null;
  arabicText: string | null;
}

const gradeDescriptions: Record<HadithGrade, string> = {
  SAHIH: "This hadith has an authentic chain of narration with trustworthy narrators. It can be used as evidence in Islamic rulings.",
  HASAN: "This hadith has a good chain of narration. It is acceptable for use as evidence, though not as strong as Sahih.",
  DAIF: "This hadith has a weak chain of narration due to issues with narrators or text. It should not be used as primary evidence.",
  MAWDU: "This hadith is fabricated and falsely attributed to the Prophet (peace be upon him). It should not be attributed to him.",
  UNKNOWN: "This hadith could not be verified against primary sources. Please consult a qualified hadith scholar.",
};

export default function HadithCheckerPage() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<HadithResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCheck = useCallback(async () => {
    if (!text.trim() || text.trim().length < 10) {
      setError("Please enter hadith text (at least 10 characters)");
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/hadith", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: text.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to check hadith");
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      console.error("Error:", err);
      setError("Failed to check hadith. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [text]);

  const handleReset = () => {
    setText("");
    setResult(null);
    setError(null);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
            <ShieldCheck className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-3xl md:text-4xl font-heading font-bold mb-2">
            Hadith Authenticity Checker
          </h1>
          <p className="text-gray-600">
            Verify the authenticity of hadith by checking their grade and original sources
          </p>
        </div>

        {/* Input Card */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="space-y-4">
              <label className="text-sm font-medium text-gray-700">
                Enter Hadith Text
              </label>
              <Textarea
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  setError(null);
                }}
                placeholder="Paste the hadith text you want to verify... (e.g., 'Actions are judged by intentions')"
                className="min-h-[150px] text-base"
                disabled={isLoading}
              />

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2 text-sm text-red-600"
                >
                  <AlertTriangle className="h-4 w-4" />
                  {error}
                </motion.div>
              )}

              {/* Actions */}
              <div className="flex items-center justify-between pt-2">
                <p className="text-xs text-gray-500">
                  {text.length}/1000 characters
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    onClick={handleReset}
                    disabled={isLoading}
                  >
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Reset
                  </Button>
                  <Button
                    onClick={handleCheck}
                    disabled={isLoading || !text.trim()}
                    className="bg-primary hover:bg-primary/90"
                  >
                    {isLoading ? (
                      <>
                        <Search className="h-4 w-4 mr-2 animate-pulse" />
                        Checking...
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="h-4 w-4 mr-2" />
                        Check Authenticity
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Result Section */}
        <AnimatePresence mode="wait">
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Card className="overflow-hidden">
                <CardHeader
                  className={`${
                    result.grade === "SAHIH"
                      ? "bg-green-50 border-green-200"
                      : result.grade === "HASAN"
                      ? "bg-blue-50 border-blue-200"
                      : result.grade === "DAIF"
                      ? "bg-amber-50 border-amber-200"
                      : result.grade === "MAWDU"
                      ? "bg-red-50 border-red-200"
                      : "bg-gray-50 border-gray-200"
                  } border-b`}
                >
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <ShieldCheck className="h-5 w-5" />
                      Verification Result
                    </CardTitle>
                    <HadithBadge grade={result.grade} confidence={result.confidence} />
                  </div>
                </CardHeader>

                <CardContent className="p-6 space-y-6">
                  {/* Grade Description */}
                  <div className="p-4 rounded-lg bg-gray-50 border">
                    <p className="text-sm text-gray-700">
                      {gradeDescriptions[result.grade]}
                    </p>
                  </div>

                  {/* Hadith Details */}
                  {(result.book || result.hadithNo || result.narrator) && (
                    <div className="space-y-4">
                      <h4 className="font-medium text-gray-900 flex items-center gap-2">
                        <BookOpen className="h-4 w-4" />
                        Source Information
                      </h4>
                      <div className="grid gap-3">
                        {result.book && (
                          <div className="flex items-center gap-3 p-3 rounded-lg bg-white border">
                            <BookOpen className="h-4 w-4 text-gray-400" />
                            <div>
                              <p className="text-xs text-gray-500">Book</p>
                              <p className="font-medium">{result.book}</p>
                            </div>
                          </div>
                        )}
                        {result.hadithNo && (
                          <div className="flex items-center gap-3 p-3 rounded-lg bg-white border">
                            <Hash className="h-4 w-4 text-gray-400" />
                            <div>
                              <p className="text-xs text-gray-500">Hadith Number</p>
                              <p className="font-medium">{result.hadithNo}</p>
                            </div>
                          </div>
                        )}
                        {result.narrator && (
                          <div className="flex items-center gap-3 p-3 rounded-lg bg-white border">
                            <User className="h-4 w-4 text-gray-400" />
                            <div>
                              <p className="text-xs text-gray-500">Narrator</p>
                              <p className="font-medium">{result.narrator}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Explanation */}
                  {result.explanation && (
                    <div className="space-y-2">
                      <h4 className="font-medium text-gray-900 flex items-center gap-2">
                        <Info className="h-4 w-4" />
                        Additional Information
                      </h4>
                      <p className="text-sm text-gray-600 p-4 rounded-lg bg-blue-50 border border-blue-200">
                        {result.explanation}
                      </p>
                    </div>
                  )}

                  {/* Arabic Text */}
                  {result.arabicText && (
                    <div className="space-y-2">
                      <h4 className="font-medium text-gray-900 flex items-center gap-2">
                        <Volume2 className="h-4 w-4" />
                        Arabic Text
                      </h4>
                      <p className="text-xl text-right leading-loose p-4 rounded-lg bg-gray-50 border font-arabic" dir="rtl">
                        {result.arabicText}
                      </p>
                    </div>
                  )}

                  <Separator />

                  {/* Disclaimer */}
                  <div className="p-4 rounded-lg bg-amber-50 border border-amber-200">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="h-4 w-4 text-amber-600 flex-shrink-0 mt-0.5" />
                      <p className="text-xs text-amber-800">
                        <strong>Note:</strong> This verification is for educational purposes. 
                        For scholarly authentication, please consult a qualified hadith specialist (Muhaddith). 
                        Confidence scores indicate the certainty of the classification.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Grade Guide */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Info className="h-5 w-5" />
              Understanding Hadith Grades
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4">
              {(
                [
                  { grade: "SAHIH", label: "Sahih", desc: "Authentic - Chain complete with trustworthy narrators" },
                  { grade: "HASAN", label: "Hasan", desc: "Good - Acceptable but not as strong as Sahih" },
                  { grade: "DAIF", label: "Da'if", desc: "Weak - Issues in chain or text" },
                  { grade: "MAWDU", label: "Mawdu", desc: "Fabricated - Falsely attributed to Prophet ﷺ" },
                  { grade: "UNKNOWN", label: "Unknown", desc: "Cannot verify - Consult a scholar" },
                ] as const
              ).map((item) => (
                <div
                  key={item.grade}
                  className="flex items-start gap-3 p-3 rounded-lg bg-gray-50"
                >
                  <HadithBadge grade={item.grade} size="sm" />
                  <p className="text-sm text-gray-600">{item.desc}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
