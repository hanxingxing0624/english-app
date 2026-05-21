import { NextResponse } from "next/server";
import { getWord, deleteWord } from "@/services/vocabulary.service";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const word = await getWord(Number(id));
  if (!word) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ word });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await deleteWord(Number(id));
  return NextResponse.json({ success: true });
}
