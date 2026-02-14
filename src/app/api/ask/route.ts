import { NextRequest } from "next/server";
import ZAI from "z-ai-web-dev-sdk";
import { buildSystemPrompt } from "@/lib/ai/systemPrompt";
import { retrieveRelevantSources, formatSourceForContext } from "@/lib/rag/pinecone";
import { z } from "zod";

const schema = z.object({
  question: z.string().min(3).max(500),
  madhab: z.enum(["HANAFI", "SHAFII", "MALIKI", "HANBALI", "GENERAL"]),
  language: z.enum(["EN", "UR"]),
});

// Timeout wrapper for AI calls
async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  const timeout = new Promise<never>((_, reject) => 
    setTimeout(() => reject(new Error(`Request timed out after ${ms/1000} seconds. Please try again.`)), ms)
  );
  return Promise.race([promise, timeout]);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { question, madhab, language } = schema.parse(body);

    console.log("Processing question:", { question: question.substring(0, 50) + "...", madhab, language });

    // Retrieve relevant sources
    const sources = await retrieveRelevantSources(question, madhab);
    const context = sources
      .map(formatSourceForContext)
      .join("\n\n");

    console.log("Retrieved sources:", sources.length);

    // Initialize AI
    const zai = await ZAI.create();

    console.log("Calling AI API...");

    // Create the completion with timeout (30 seconds max)
    const completion = await withTimeout(
      zai.chat.completions.create({
        messages: [
          {
            role: "system",
            content: buildSystemPrompt(madhab, language),
          },
          {
            role: "user",
            content: `Context from verified sources:\n${context}\n\nQuestion: ${question}`,
          },
        ],
        model: "claude-sonnet-4-5-20250929",
        max_tokens: 2000,
        temperature: 0.1,
      }),
      30000 // 30 second timeout
    );

    console.log("AI API response received");

    // Safely extract content
    const responseContent = completion?.choices?.[0]?.message?.content;

    if (!responseContent) {
      console.error("Empty response structure");
      throw new Error("Empty response from AI. Please try again.");
    }

    console.log("Got response, length:", responseContent.length);

    // Return as JSON response (more reliable than streaming for mobile)
    return new Response(
      JSON.stringify({ 
        content: responseContent,
        success: true 
      }),
      {
        status: 200,
        headers: { 
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    console.error("API Error:", error);
    
    // Return detailed error for debugging
    const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
    
    return new Response(
      JSON.stringify({ 
        error: "Failed to process request", 
        details: errorMessage,
        success: false
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}
