import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ clubId: string }> }) {
  const { clubId } = await params;
  const { schedules } = await request.json();

  // Upsert cada día
  await Promise.all(
    Object.entries(schedules).map(([dayOfWeek, data]: [string, any]) =>
      prisma.clubSchedule.upsert({
        where: { clubId_dayOfWeek: { clubId, dayOfWeek } },
        update: { openTime: data.openTime, closeTime: data.closeTime, isOpen: data.isOpen },
        create: { clubId, dayOfWeek, openTime: data.openTime, closeTime: data.closeTime, isOpen: data.isOpen },
      })
    )
  );

  return NextResponse.json({ ok: true });
}
