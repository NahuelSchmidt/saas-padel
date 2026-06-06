import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const { clubId, playerId, courtId, dayOfWeek, startTime, endTime, startDate } = await request.json();
    const abono = await prisma.subscription.create({
      data: { clubId, playerId, courtId, dayOfWeek, startTime, endTime, startDate: new Date(startDate) },
      include: { court: true, player: true },
    });
    return NextResponse.json(abono);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
