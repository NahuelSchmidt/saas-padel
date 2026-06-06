import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

interface Params {
  params: Promise<{ courtId: string }>;
}

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const { courtId } = await params;
    const body = await request.json();

    const court = await prisma.court.update({
      where: { id: courtId },
      data: body,
    });

    return NextResponse.json(court);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(_: NextRequest, { params }: Params) {
  try {
    const { courtId } = await params;
    await prisma.court.delete({ where: { id: courtId } });
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
