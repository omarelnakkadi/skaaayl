import { NextResponse } from "next/server";
import {
  deleteVenture,
  getVentureById,
  toPublicVenture,
} from "@/lib/server/storage";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const venture = await getVentureById(id);
  if (!venture) {
    return NextResponse.json({ error: "Venture not found." }, { status: 404 });
  }
  return NextResponse.json({ venture: toPublicVenture(venture) });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const deleted = await deleteVenture(id);
  if (!deleted) {
    return NextResponse.json({ error: "Venture not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
