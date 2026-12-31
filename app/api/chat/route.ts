import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "The AI service is not configured yet. Add OPENAI_API_KEY in your Vercel environment variables." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const messages = body.messages;

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: "Please send a message first." }, { status: 400 });
    }

    const safeMessages = messages.slice(-20).map((message: { role?: string; content?: string }) => {
      if (!["user", "assistant"].includes(message.role ?? "") || typeof message.content !== "string") {
        throw new Error("Invalid message format.");
      }
      return { role: message.role as "user" | "assistant", content: message.content.slice(0, 12000) };
    });

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const completion = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      messages: [
        { role: "system", content: "You are a helpful, clear, friendly AI assistant. Answer in the language used by the user when practical." },
        ...safeMessages
      ],
      max_tokens: 1200
    });

    const reply = completion.choices[0]?.message?.content?.trim();
    return NextResponse.json({ reply: reply || "I couldn't generate a response. Please try again." });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: "Sorry, I couldn't process that message. Please try again." },
      { status: 500 }
    );
  }
}
