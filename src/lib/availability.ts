import { prisma } from "@/lib/prisma";
import { format } from "date-fns";

type DayOfWeek =
  | "LUNES" | "MARTES" | "MIERCOLES" | "JUEVES"
  | "VIERNES" | "SABADO" | "DOMINGO";

const DAY_MAP: Record<number, DayOfWeek> = {
  0: "DOMINGO", 1: "LUNES", 2: "MARTES", 3: "MIERCOLES",
  4: "JUEVES", 5: "VIERNES", 6: "SABADO",
};

export type TimeSlot = {
  startTime: string;
  endTime: string;
  available: boolean;
  reason?: "booked" | "blocked" | "subscription" | "tournament";
};

export type CourtAvailability = {
  courtId: string;
  courtName: string;
  pricePerSlot: number;
  slots: TimeSlot[];
};

function slotsOverlap(aStart: string, aEnd: string, bStart: string, bEnd: string) {
  const toMin = (t: string) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
  return toMin(aStart) < toMin(bEnd) && toMin(aEnd) > toMin(bStart);
}

export async function getAvailability(clubId: string, date: Date): Promise<CourtAvailability[]> {
  const dayOfWeek = DAY_MAP[date.getDay()];
  const dateOnly = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  const [courts, timeSlots, bookings, subscriptions, blocks, tournamentBlocks] =
    await Promise.all([
      prisma.court.findMany({ where: { clubId, isActive: true }, orderBy: { order: "asc" } }),
      prisma.clubTimeSlot.findMany({ where: { clubId, dayOfWeek }, orderBy: { order: "asc" } }),
      prisma.booking.findMany({
        where: { clubId, date: dateOnly, status: { not: "CANCELADA" } },
        select: { courtId: true, startTime: true, endTime: true },
      }),
      prisma.subscription.findMany({
        where: { clubId, dayOfWeek, isActive: true },
        select: { courtId: true, startTime: true, endTime: true },
      }),
      prisma.block.findMany({
        where: {
          clubId,
          startAt: { lte: new Date(dateOnly.getTime() + 24 * 60 * 60 * 1000) },
          endAt: { gte: dateOnly },
        },
        select: { courtId: true, startAt: true, endAt: true },
      }),
      prisma.tournamentCourt.findMany({
        where: {
          tournament: {
            clubId, status: "EN_CURSO",
            OR: [
              { eventDate: dateOnly },
              { startDate: { lte: dateOnly }, endDate: { gte: dateOnly } },
            ],
          },
        },
        select: { courtId: true },
      }),
    ]);

  if (timeSlots.length === 0) return [];

  const tournamentCourtIds = new Set(tournamentBlocks.map((t: any) => t.courtId));

  return (courts as any[]).map((court) => {
    const slots: TimeSlot[] = timeSlots.map((slot: any) => {
      const { startTime, endTime } = slot;

      const isBooked = bookings.some(
        (b: any) => b.courtId === court.id && slotsOverlap(startTime, endTime, b.startTime, b.endTime)
      );
      const isSubscription = subscriptions.some(
        (s: any) => s.courtId === court.id && slotsOverlap(startTime, endTime, s.startTime, s.endTime)
      );
      const isBlocked = blocks.some((b: any) => {
        if (b.courtId !== court.id) return false;
        return slotsOverlap(startTime, endTime, format(b.startAt, "HH:mm"), format(b.endAt, "HH:mm"));
      });
      const isTournament = tournamentCourtIds.has(court.id);

      const reason = isBooked ? "booked"
        : isSubscription ? "subscription"
        : isBlocked ? "blocked"
        : isTournament ? "tournament"
        : undefined;

      return { startTime, endTime, available: !reason, reason };
    });

    return { courtId: court.id, courtName: court.name, pricePerSlot: Number(court.pricePerSlot), slots };
  });
}
