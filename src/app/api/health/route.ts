import { NextResponse, connection } from "next/server";

export async function GET() {
  await connection();
  return NextResponse.json({
    configured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    model: process.env.GEMINI_MODEL?.trim() || "gemini-3-flash-preview",
  });
}
