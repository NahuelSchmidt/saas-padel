import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const { supabaseId, name, email, clubName, clubSlug, clubPhone } =
      await request.json();

    // Verificar que el slug no esté tomado
    const existing = await prisma.club.findUnique({ where: { slug: clubSlug } });
    if (existing) {
      return NextResponse.json(
        { error: "Ese nombre de URL ya está en uso. Elegí otro." },
        { status: 400 }
      );
    }

    // Crear usuario y club en una transacción
    await prisma.$transaction(async (tx: any) => {
      const user = await tx.user.create({
        data: {
          supabaseId,
          email,
          name,
          role: "OWNER",
        },
      });

      const club = await tx.club.create({
        data: {
          ownerId: user.id,
          name: clubName,
          slug: clubSlug,
          phone: clubPhone || null,
        },
      });

      // Horarios por defecto: lunes a domingo 08:00-23:00
      const days = [
        "LUNES", "MARTES", "MIERCOLES", "JUEVES",
        "VIERNES", "SABADO", "DOMINGO",
      ];
      await tx.clubSchedule.createMany({
        data: days.map((day) => ({
          clubId: club.id,
          dayOfWeek: day,
          openTime: "08:00",
          closeTime: "23:00",
          isOpen: true,
        })),
      });

      // Config de notificaciones por defecto
      await tx.clubNotifConfig.create({
        data: { clubId: club.id },
      });
    });

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error("[onboarding]", err);
    return NextResponse.json(
      { error: err.message || "Error interno" },
      { status: 500 }
    );
  }
}
