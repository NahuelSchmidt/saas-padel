import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ tournamentId: string }> }) {
  const { tournamentId } = await params;
  const body = await request.json();
  const tournament = await prisma.tournament.update({ where: { id: tournamentId }, data: body });
  return NextResponse.json(tournament);
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ tournamentId: string }> }) {
  const { tournamentId } = await params;
  await prisma.tournament.delete({ where: { id: tournamentId } });
  return NextResponse.json({ ok: true });
}
