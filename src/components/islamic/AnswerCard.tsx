"use client";

import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BookOpen,
  Quote,
  Scale,
  Info,
  AlertTriangle,
  Sparkles,
  MessageSquare,
  ExternalLink,
  Link2,
} from "lucide-react";
import { motion } from "framer-motion";
import type { Madhab } from "./MadhabPicker";

interface AnswerCardProps {
  content: string;
  madhab: Madhab;
  isStreaming?: boolean;
  className?: string;
}

interface ParsedSection {
  type: "answer" | "quran" | "hadith" | "madhab" | "other" | "ai" | "disclaimer" | "resources";
  title: string;
  content: string;
}

// Parse bold text **text**
function parseBoldText(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index} className="font-semibold">{part.slice(2, -2)}</strong>;
    }
    return <span key={index}>{part}</span>;
  });
}

// Parse text and handle both links and bold
function parseTextWithFormatting(text: string): React.ReactNode[] {
  const elements: React.ReactNode[] = [];
  // Match markdown links: [text](url)
  const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
  let lastIndex = 0;
  let match;
  let key = 0;

  while ((match = linkRegex.exec(text)) !== null) {
    // Add text before the link (with bold parsing)
    if (match.index > lastIndex) {
      const beforeText = text.slice(lastIndex, match.index);
      elements.push(<span key={key++}>{parseBoldText(beforeText)}</span>);
    }

    const linkText = match[1];
    const linkUrl = match[2];

    // Determine if this is a source/link reference
    const isSourceLink = linkText.toLowerCase().includes('surah') ||
                         linkText.toLowerCase().includes('hadith') ||
                         linkText.toLowerCase().includes('quran') ||
                         linkText.toLowerCase().includes('book') ||
                         linkText.toLowerCase().includes('chapter') ||
                         linkUrl.includes('quran.com') ||
                         linkUrl.includes('sunnah.com');

    // Create clickable link button
    elements.push(
      <a
        key={key++}
        href={linkUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 px-2 py-0.5 bg-primary/10 text-primary rounded-md hover:bg-primary/20 transition-colors text-sm font-medium mx-1 no-underline"
      >
        {isSourceLink ? (
          <>
            <Link2 className="h-3 w-3" />
            Source
          </>
        ) : (
          <>
            <ExternalLink className="h-3 w-3" />
            {linkText}
          </>
        )}
      </a>
    );

    lastIndex = match.index + match[0].length;
  }

  // Add remaining text (with bold parsing)
  if (lastIndex < text.length) {
    const remainingText = text.slice(lastIndex);
    elements.push(<span key={key++}>{parseBoldText(remainingText)}</span>);
  }

  return elements.length > 0 ? elements : [<span key={0}>{text}</span>];
}

// Process content with all markdown parsing
function processContent(content: string): React.ReactNode {
  const lines = content.split('\n');
  
  return lines.map((line, index) => {
    // Check for bullet points
    if (line.startsWith('- ')) {
      return (
        <div key={index} className="flex gap-2 my-1.5">
          <span className="text-primary flex-shrink-0">•</span>
          <span>{parseTextWithFormatting(line.slice(2))}</span>
        </div>
      );
    }
    
    // Check for table rows
    if (line.startsWith('|')) {
      const cells = line.split('|').filter(c => c.trim());
      if (cells.every(c => c.trim().match(/^-+$/))) {
        return null; // Skip separator rows
      }
      return (
        <div key={index} className="grid grid-cols-3 gap-2 py-1.5 border-b border-gray-200 last:border-0 text-sm">
          {cells.map((cell, cellIndex) => (
            <span key={cellIndex}>{parseBoldText(cell.trim())}</span>
          ))}
        </div>
      );
    }

    // Check for horizontal rule
    if (line.trim() === '---') {
      return <Separator key={index} className="my-3" />;
    }

    // Empty line
    if (!line.trim()) {
      return <div key={index} className="h-2" />;
    }

    // Regular text - parse links and bold
    return (
      <div key={index} className="my-1 leading-relaxed">
        {parseTextWithFormatting(line)}
      </div>
    );
  });
}

function parseResponse(response: string): ParsedSection[] {
  const sections: ParsedSection[] = [];
  
  // Split by ## headings
  const parts = response.split(/##\s*/).filter(Boolean);
  
  for (const part of parts) {
    const lines = part.trim().split("\n");
    const title = lines[0]?.trim();
    const content = lines.slice(1).join("\n").trim();
    
    if (!title) continue;
    
    let type: ParsedSection["type"] = "answer";
    
    if (title.includes("ANSWER")) {
      type = "answer";
    } else if (title.includes("QURANIC")) {
      type = "quran";
    } else if (title.includes("HADITH")) {
      type = "hadith";
    } else if (title.includes("RULING") || title.includes("MADHAB") || title.includes("SCHOOL")) {
      type = "madhab";
    } else if (title.includes("OTHER") || title.includes("COMPARISON")) {
      type = "other";
    } else if (title.includes("RESOURCES")) {
      type = "resources";
    } else if (title.includes("AI EXPLANATION")) {
      type = "ai";
    } else if (title.includes("DISCLAIMER")) {
      type = "disclaimer";
    }
    
    sections.push({ type, title, content });
  }
  
  // If no sections found, treat entire response as answer
  if (sections.length === 0 && response.trim()) {
    sections.push({
      type: "answer",
      title: "Answer",
      content: response.trim(),
    });
  }
  
  return sections;
}

const sectionIcons: Record<ParsedSection["type"], React.ReactNode> = {
  answer: <MessageSquare className="h-4 w-4" />,
  quran: <BookOpen className="h-4 w-4" />,
  hadith: <Quote className="h-4 w-4" />,
  madhab: <Scale className="h-4 w-4" />,
  other: <Info className="h-4 w-4" />,
  resources: <ExternalLink className="h-4 w-4" />,
  ai: <Sparkles className="h-4 w-4" />,
  disclaimer: <AlertTriangle className="h-4 w-4" />,
};

const sectionColors: Record<ParsedSection["type"], string> = {
  answer: "bg-white border-gray-200",
  quran: "bg-gradient-to-br from-emerald-50 to-green-50 border-emerald-200",
  hadith: "bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200",
  madhab: "bg-gradient-to-br from-purple-50 to-indigo-50 border-purple-200",
  other: "bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200",
  resources: "bg-gradient-to-br from-teal-50 to-emerald-50 border-teal-200",
  ai: "bg-gradient-to-br from-gray-50 to-slate-50 border-gray-300",
  disclaimer: "bg-gradient-to-br from-red-50 to-orange-50 border-red-200",
};

export function AnswerCard({ content, madhab, isStreaming, className }: AnswerCardProps) {
  const sections = parseResponse(content);
  
  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardHeader className="bg-gradient-to-r from-primary/5 to-primary/10 border-b">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            Islamic Knowledge Response
          </CardTitle>
          <Badge variant="outline" className="text-xs">
            {madhab} School
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="p-0">
        {sections.length === 0 && isStreaming ? (
          <div className="p-6 space-y-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ) : (
          <div className="divide-y">
            {sections.map((section, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={cn("p-4", sectionColors[section.type])}
              >
                <div className="flex items-center gap-2 mb-3">
                  <span
                    className={cn(
                      "p-1.5 rounded-full",
                      section.type === "disclaimer" && "text-red-600 bg-red-100"
                    )}
                  >
                    {sectionIcons[section.type]}
                  </span>
                  <h4 className="font-semibold text-gray-800 text-lg">
                    {section.title.replace(/[⚠️📖🕌📚⚖️🔄📎]/g, "").trim()}
                  </h4>
                </div>
                <div className="text-gray-700 leading-relaxed">
                  {processContent(section.content)}
                </div>
              </motion.div>
            ))}
            
            {isStreaming && (
              <div className="p-4 bg-gray-50">
                <div className="flex items-center gap-2 text-gray-500">
                  <div className="animate-pulse flex gap-1">
                    <div className="h-2 w-2 bg-gray-400 rounded-full" />
                    <div className="h-2 w-2 bg-gray-400 rounded-full animate-delay-100" />
                    <div className="h-2 w-2 bg-gray-400 rounded-full animate-delay-200" />
                  </div>
                  <span className="text-sm">Generating response...</span>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface StreamingAnswerCardProps {
  className?: string;
}

export function StreamingAnswerCardSkeleton({ className }: StreamingAnswerCardProps) {
  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardHeader className="bg-gradient-to-r from-primary/5 to-primary/10 border-b">
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-5 w-20" />
        </div>
      </CardHeader>
      <CardContent className="p-4 space-y-4">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Separator />
        <Skeleton className="h-20 w-full" />
        <Separator />
        <Skeleton className="h-16 w-full" />
      </CardContent>
    </Card>
  );
}
