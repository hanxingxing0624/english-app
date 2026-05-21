import { NextResponse } from "next/server";
import { getContext, addMessage } from "@/services/conversation.service";
import { SYSTEM_PROMPT } from "@/lib/ai/conversation";
import { chat } from "@/lib/ai/client";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const messageText = formData.get("message") as string;
    const audio = formData.get("audio") as Blob | null;

    let userMessage = messageText || "";

    // If audio provided but no text, note that STT needs a separate service
    if (audio && audio.size > 0 && !userMessage) {
      return NextResponse.json(
        { reply: "Voice input requires a speech-to-text service. Please type your message instead, or use Chrome (which has built-in speech recognition)." },
        { status: 200 }
      );
    }

    if (!userMessage || userMessage.trim().length === 0) {
      return NextResponse.json({ error: "No message" }, { status: 400 });
    }

    await addMessage("user", userMessage);
    const history = await getContext(30);

    const messages = [
      { role: "system" as const, content: SYSTEM_PROMPT },
      ...history.map((m) => ({ role: m.role as "user" | "assistant", content: m.content })),
    ];

    const reply = await chat(messages, { maxTokens: 1024, temperature: 0.8 });
    if (!reply) throw new Error("No response");

    await addMessage("assistant", reply);
    return NextResponse.json({ reply, transcript: userMessage });
  } catch (err) {
    console.error("Chat error:", err);
    return NextResponse.json({ error: "Chat failed" }, { status: 500 });
  }
}
