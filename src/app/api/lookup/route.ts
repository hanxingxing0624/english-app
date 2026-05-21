import { NextResponse } from "next/server";
import { lookupWord } from "@/lib/dictionary/lookup";

export async function POST(request: Request) {
  try {
    const { word } = await request.json();
    if (!word) return NextResponse.json({ error: "Missing word" }, { status: 400 });

    const result = await lookupWord(word);
    if (!result) return NextResponse.json({ error: "Word not found" }, { status: 404 });

    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Lookup failed" }, { status: 500 });
  }
}
