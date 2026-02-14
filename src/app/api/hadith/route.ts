import { NextRequest, NextResponse } from "next/server";
import ZAI from "z-ai-web-dev-sdk";
import { z } from "zod";
import { buildHadithCheckPrompt } from "@/lib/ai/systemPrompt";

const schema = z.object({
  text: z.string().min(10).max(1000),
});

// Mock hadith database for demonstration
const knownHadiths: Record<string, {
  grade: string;
  book: string;
  volume: string | null;
  hadithNo: string;
  narrator: string;
  explanation: string;
}> = {
  "actions are judged by intentions": {
    grade: "SAHIH",
    book: "Sahih al-Bukhari",
    volume: "1",
    hadithNo: "1",
    narrator: "Umar ibn Al-Khattab",
    explanation: "This is one of the most famous and foundational hadiths in Islam. It is the first hadith in Sahih al-Bukhari and establishes the importance of intention in all actions.",
  },
  "whoever fasts during ramadan": {
    grade: "SAHIH",
    book: "Sahih al-Bukhari",
    volume: "3",
    hadithNo: "38",
    narrator: "Abu Hurairah",
    explanation: "This hadith emphasizes the spiritual benefits of fasting during Ramadan with sincere faith and hope for Allah's reward.",
  },
  "the key to paradise": {
    grade: "HASAN",
    book: "Sunan at-Tirmidhi",
    volume: "1",
    hadithNo: "4",
    narrator: "Ali ibn Abi Talib",
    explanation: "This hadith highlights the centrality of prayer and ablution in Islamic practice.",
  },
  "fasting is a shield": {
    grade: "SAHIH",
    book: "Sahih al-Bukhari",
    volume: "3",
    hadithNo: "1901",
    narrator: "Abu Hurairah",
    explanation: "This hadith describes fasting as protection from sins and the Hell-fire.",
  },
};

function findMatchingHadith(text: string) {
  const textLower = text.toLowerCase();
  
  for (const [key, value] of Object.entries(knownHadiths)) {
    if (textLower.includes(key) || key.split(" ").some(word => textLower.includes(word) && word.length > 5)) {
      return value;
    }
  }
  
  return null;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { text } = schema.parse(body);

    // First check our mock database
    const knownHadith = findMatchingHadith(text);
    
    if (knownHadith) {
      return NextResponse.json({
        grade: knownHadith.grade,
        confidence: knownHadith.grade === "SAHIH" ? 0.95 : 0.85,
        book: knownHadith.book,
        volume: knownHadith.volume,
        hadithNo: knownHadith.hadithNo,
        narrator: knownHadith.narrator,
        explanation: knownHadith.explanation,
        arabicText: null,
      });
    }

    // If not found in mock database, use AI to analyze
    const zai = await ZAI.create();
    
    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: "system",
          content: buildHadithCheckPrompt(),
        },
        {
          role: "user",
          content: `Analyze this hadith text and provide verification details:\n\n"${text}"\n\nRespond only with valid JSON matching the specified format.`,
        },
      ],
      model: "claude-sonnet-4-5-20250929",
      max_tokens: 1000,
      temperature: 0.1,
    });

    const responseText = completion.choices[0]?.message?.content || "";
    
    // Try to extract JSON from the response
    try {
      // Remove markdown code blocks if present
      let jsonStr = responseText;
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        jsonStr = jsonMatch[0];
      }
      
      const result = JSON.parse(jsonStr);
      
      // Ensure all required fields are present
      return NextResponse.json({
        grade: result.grade || "UNKNOWN",
        confidence: result.confidence || 0.5,
        book: result.book || null,
        volume: result.volume || null,
        hadithNo: result.hadithNo || null,
        narrator: result.narrator || null,
        explanation: result.explanation || "Unable to provide detailed explanation.",
        arabicText: result.arabicText || null,
      });
    } catch {
      // If JSON parsing fails, return a default response
      return NextResponse.json({
        grade: "UNKNOWN",
        confidence: 0.3,
        book: null,
        volume: null,
        hadithNo: null,
        narrator: null,
        explanation: "This hadith text could not be verified against primary sources. Please consult a qualified scholar for authentication.",
        arabicText: null,
      });
    }
  } catch (error) {
    console.error("Hadith check error:", error);
    return NextResponse.json(
      { error: "Failed to check hadith" },
      { status: 500 }
    );
  }
}
