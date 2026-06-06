import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const {
      slug, courtId, date, startTime, endTime,
      playerName, playerEmail, playerPhone,
      supabaseId, additionalPlayers,
    } = await request.json();

    const club = await prisma.club.findUnique({ where: { slug } });
    if (!club) return NextResponse.json({ error: "Club no encontrado" }, { status: 404 });

    const court = await prisma.court.findUnique({ where: { id: courtId } });
    if (!court) return NextResponse.json({ error: "Cancha no encontrada" }, { status: 404 });

    // Verificar que no esté ocupado
    const dateObj = new Date(date);
    const conflict = await prisma.booking.findFirst({
      where: {
        courtId,
        date: dateObj,
        status: { not: "CANCELADA" },
        OR: [
          { startTime: { lte: startTime }, endTime: { gt: startTime } },
          { startTime: { lt: endTime }, endTime: { gte: endTime } },
          { startTime: { gte: startTime }, endTime: { lte: endTime } },
        ],
      },
    });
    if (conflict) return NextResponse.json({ error: "Ese turno ya está reservado." }, { status: 409 });

    // Crear usuario guest (email único por reserva)
    const player = await prisma.user.create({
      data: {
        supabaseId: `guest-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        email: playerEmail,
        name: playerName,
        phone: playerPhone ?? null,
        role: "PLAYER",
      },
    });

    // Agregar como miembro del club si no lo es
    await prisma.clubMember.upsert({
      where: { clubId_userId: { clubId: club.id, userId: player.id } },
      update: {},
      create: { clubId: club.id, userId: player.id },
    });

    // Crear reserva
    const booking = await prisma.booking.create({
      data: {
        clubId: club.id,
        courtId,
        playerId: player.id,
        date: dateObj,
        startTime,
        endTime,
        status: club.requiresUpfrontPayment ? "PENDIENTE_PAGO" : "CONFIRMADA",
        totalAmount: court.pricePerSlot,
        additionalPlayers: {
          create: (additionalPlayers ?? []).map((p: any) => ({
            name: p.name,
            phone: p.phone ?? null,
          })),
        },
      },
      include: { court: true, player: true, additionalPlayers: true },
    });

    return NextResponse.json(booking);
  } catch (err: any) {
    console.error("[bookings POST]", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
