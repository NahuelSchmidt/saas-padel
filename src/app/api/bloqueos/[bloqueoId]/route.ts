import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ bloqueoId: string }> }) {
  const { bloqueoId } = await params;
  await prisma.block.delete({ where: { id: bloqueoId } });
  return NextResponse.json({ ok: true });
}
