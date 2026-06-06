import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ clubId: string }> }) {
  const { clubId } = await params;
  const { slots } = await request.json();

  // Borrar todos los turnos del club y recrear
  await prisma.clubTimeSlot.deleteMany({ where: { clubId } });

  const toCreate: any[] = [];
  for (const [dayOfWeek, daySlots] of Object.entries(slots) as [string, any[]][]) {
    daySlots.forEach((slot, idx) => {
      toCreate.push({ clubId, dayOfWeek, startTime: slot.startTime, endTime: slot.endTime, order: idx });
    });
  }

  if (toCreate.length > 0) {
    await prisma.clubTimeSlot.createMany({ data: toCreate });
  }

  return NextResponse.json({ ok: true });
}
