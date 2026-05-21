import { NextResponse } from "next/server";
import { lookupWordInReading } from "@/services/reading.service";

export async function POST(request: Request) {
  const { word, articleId } = await request.json();
  if (!word) return NextResponse.json({ error: "Missing word" }, { status: 400 });
  const result = await lookupWordInReading(word, articleId);
  if (!result) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(result);
}
