"use client";

import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  MadhabPicker,
  LanguageToggle,
  AnswerCard,
  StreamingAnswerCardSkeleton,
  AudioInput,
  AudioOutput,
  type Madhab,
  type Language,
} from "@/components/islamic";
import {
  Send,
  RotateCcw,
  BookOpen,
  Sparkles,
  AlertCircle,
  Lightbulb,
  Volume2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const suggestedQuestions = [
  "What is the ruling on fasting during Ramadan?",
  "How should I perform wudu (ablution)?",
  "What are the conditions for prayer to be valid?",
  "Is it permissible to combine prayers while traveling?",
  "What is the Islamic ruling on interest (riba)?",
];

export default function AskPage() {
  const [question, setQuestion] = useState("");
  const [madhab, setMadhab] = useState<Madhab>("HANAFI");
  const [language, setLanguage] = useState<Language>("EN");
  const [answer, setAnswer] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = useCallback(async () => {
    if (!question.trim() || question.trim().length < 3) {
      setError("Please enter a valid question (at least 3 characters)");
      return;
    }

    setIsLoading(true);
    setError(null);
    setAnswer("");

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 35000);

      const response = await fetch("/api/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: question.trim(),
          madhab,
          language,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      const data = await response.json();

      if (!response.ok || !data.success) {
        console.error("API Error Response:", data);
        throw new Error(data.details || data.error || "Failed to get response from server");
      }

      if (data.content) {
        const fullContent = data.content;
        let currentIndex = 0;
        const chunkSize = 20;

        const animateText = () => {
          if (currentIndex < fullContent.length) {
            const nextIndex = Math.min(currentIndex + chunkSize, fullContent.length);
            setAnswer(fullContent.slice(0, nextIndex));
            currentIndex = nextIndex;
            setTimeout(animateText, 10);
          } else {
            setIsLoading(false);
          }
        };

        animateText();
        return;
      }
    } catch (err) {
      console.error("Error:", err);
      const errorMessage = err instanceof Error
        ? (err.name === 'AbortError' ? "Request timed out. Please try again with a shorter question." : err.message)
        : "Failed to get answer. Please check your connection and try again.";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [question, madhab, language]);

  const handleReset = () => {
    setQuestion("");
    setAnswer("");
    setError(null);
  };

  const handleSuggestedQuestion = (q: string) => {
    setQuestion(q);
    setError(null);
  };

  const handleVoiceTranscript = (text: string) => {
    setQuestion(text);
    setError(null);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-heading font-bold mb-2">
            Ask a Question
          </h1>
          <p className="text-gray-600">
            Get verified Islamic answers from authentic sources
          </p>
        </div>

        {/* Main Ask Form */}
        <Card className="mb-8">
          <CardContent className="p-6">
            {/* Settings Row */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  Select School of Thought (Madhab)
                </label>
                <MadhabPicker value={madhab} onChange={setMadhab} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  Response Language
                </label>
                <LanguageToggle value={language} onChange={setLanguage} />
              </div>
            </div>

            <Separator className="my-6" />

            {/* Question Input */}
            <div className="space-y-4">
              <label className="text-sm font-medium text-gray-700">
                Your Question
              </label>
              <div className="relative">
                <Textarea
                  value={question}
                  onChange={(e) => {
                    setQuestion(e.target.value);
                    setError(null);
                  }}
                  placeholder="Type your Islamic question here... (e.g., What is the ruling on fasting during Ramadan?)"
                  className="min-h-[120px] text-base pr-12"
                  disabled={isLoading}
                />
                <div className="absolute bottom-3 right-3">
                  <AudioInput
                    onTranscript={handleVoiceTranscript}
                    language={language === "UR" ? "ur" : "en"}
                  />
                </div>
              </div>

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2 text-sm text-red-600 bg-red-50 p-3 rounded-lg"
                >
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  <span>{error}</span>
                </motion.div>
              )}

              {/* Actions */}
              <div className="flex items-center justify-between pt-2">
                <p className="text-xs text-gray-500">
                  {question.length}/500 characters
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
                    onClick={handleSubmit}
                    disabled={isLoading || !question.trim()}
                    className="bg-primary hover:bg-primary/90"
                  >
                    {isLoading ? (
                      <>
                        <Sparkles className="h-4 w-4 mr-2 animate-pulse" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4 mr-2" />
                        Ask Question
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Answer Section */}
        <AnimatePresence mode="wait">
          {isLoading && !answer ? (
            <motion.div
              key="skeleton"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <StreamingAnswerCardSkeleton />
            </motion.div>
          ) : answer ? (
            <motion.div
              key="answer"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              <AnswerCard
                content={answer}
                madhab={madhab}
                isStreaming={isLoading}
              />

              {/* Audio Output */}
              <Card className="bg-primary/5 border-primary/20">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Volume2 className="h-5 w-5 text-primary" />
                    <span className="text-sm font-medium">Listen to Answer</span>
                  </div>
                  <AudioOutput
                    text={answer.replace(/[#*_`]/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')}
                    language={language === "UR" ? "ur" : "en"}
                  />
                </CardContent>
              </Card>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Suggested Questions */}
        {!answer && !isLoading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="bg-gray-50 border-dashed">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Lightbulb className="h-5 w-5 text-amber-500" />
                  <h3 className="font-medium">Suggested Questions</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {suggestedQuestions.map((q) => (
                    <Button
                      key={q}
                      variant="outline"
                      size="sm"
                      onClick={() => handleSuggestedQuestion(q)}
                      className="text-gray-600 hover:text-primary hover:border-primary"
                    >
                      {q}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Info Card */}
        <Card className="mt-8 bg-amber-50 border-amber-200">
          <CardContent className="p-4 flex items-start gap-3">
            <BookOpen className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-amber-800">
              <strong>Remember:</strong> All answers are sourced from verified Islamic texts
              including the Holy Quran and authenticated Hadith collections. Each statement includes
              clickable source links for verification. For personal fatwas,
              please consult a qualified scholar.
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
