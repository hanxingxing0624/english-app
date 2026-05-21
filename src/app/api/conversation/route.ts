import { NextResponse } from "next/server";
import { getHistory, clearHistory } from "@/services/conversation.service";

export async function GET() {
  const messages = await getHistory(100);
  return NextResponse.json({ messages });
}

export async function DELETE() {
  await clearHistory();
  return NextResponse.json({ success: true });
}
