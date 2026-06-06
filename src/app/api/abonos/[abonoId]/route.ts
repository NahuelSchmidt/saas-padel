import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ abonoId: string }> }) {
  const { abonoId } = await params;
  await prisma.subscription.delete({ where: { id: abonoId } });
  return NextResponse.json({ ok: true });
}
