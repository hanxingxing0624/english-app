import { NextResponse } from "next/server";
import { getTodayArticle, getArchive } from "@/services/reading.service";

export async function GET() {
  const today = await getTodayArticle();
  const archive = await getArchive(30);
  return NextResponse.json({ today, archive });
}
