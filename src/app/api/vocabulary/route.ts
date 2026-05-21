import { NextResponse } from "next/server";
import { listWords, addWord } from "@/services/vocabulary.service";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || undefined;
  const mastery = searchParams.get("mastery");
  const page = Number(searchParams.get("page")) || 1;
  const limit = Math.min(Number(searchParams.get("limit")) || 50, 100);

  const result = await listWords({ q, mastery: mastery ? Number(mastery) : undefined, page, limit });
  return NextResponse.json(result);
}

export async function POST(request: Request) {
  const body = await request.json();
  const { word, translation, definition, partOfSpeech, phonetic, examples } = body;
  if (!word || !translation) {
    return NextResponse.json({ error: "word and translation required" }, { status: 400 });
  }
  const result = await addWord({ word, translation, definition, partOfSpeech, phonetic, examples });
  return NextResponse.json({ word: result });
}
