import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const { clubId, name, type, eventDate, maxParticipants, entryFee, matchDuration, description } = await request.json();
    const tournament = await prisma.tournament.create({
      data: {
        clubId, name, type, description,
        eventDate: eventDate ? new Date(eventDate) : null,
        maxParticipants, entryFee, matchDuration,
      },
      include: { _count: { select: { registrations: true } } },
    });
    return NextResponse.json(tournament);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
