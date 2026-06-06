import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { format, startOfWeek, addDays } from "date-fns";
import { es } from "date-fns/locale";

async function getClub(supabaseId: string) {
  const dbUser = await prisma.user.findUnique({
    where: { supabaseId },
    include: { ownedClubs: { take: 1 } },
  });
  return dbUser?.ownedClubs[0] ?? null;
}

export default async function ReservasPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const club = await getClub(user.id);
  if (!club) redirect("/onboarding");

  const today = new Date();
  const weekStart = startOfWeek(today, { weekStartsOn: 1 });
  const weekEnd = addDays(weekStart, 6);

  const bookings = await prisma.booking.findMany({
    where: {
      clubId: club.id,
      date: { gte: weekStart, lte: weekEnd },
      status: { not: "CANCELADA" },
    },
    include: { court: true, player: true },
    orderBy: [{ date: "asc" }, { startTime: "asc" }],
  });

  const courts = await prisma.court.findMany({
    where: { clubId: club.id, isActive: true },
    orderBy: { order: "asc" },
  });

  // Agrupar por día
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Reservas</h2>
        <p className="text-muted-foreground text-sm">
          Semana del {format(weekStart, "d 'de' MMMM", { locale: es })} al{" "}
          {format(weekEnd, "d 'de' MMMM", { locale: es })}
        </p>
      </div>

      <div className="space-y-4">
        {days.map((day) => {
          const dayBookings = (bookings as any[]).filter(
            (b) =>
              format(new Date(b.date), "yyyy-MM-dd") ===
              format(day, "yyyy-MM-dd")
          );
          return (
            <div key={day.toISOString()} className="bg-white rounded-xl border">
              <div className="px-4 py-3 border-b flex items-center justify-between">
                <h3 className="font-semibold capitalize">
                  {format(day, "EEEE d 'de' MMMM", { locale: es })}
                </h3>
                <span className="text-sm text-muted-foreground">
                  {dayBookings.length} reserva{dayBookings.length !== 1 ? "s" : ""}
                </span>
              </div>
              {dayBookings.length === 0 ? (
                <p className="px-4 py-4 text-sm text-muted-foreground">Sin reservas.</p>
              ) : (
                <div className="divide-y">
                  {dayBookings.map((b: any) => (
                    <div key={b.id} className="px-4 py-3 flex items-center justify-between">
                      <div>
                        <p className="font-medium text-sm">{b.player.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {b.court.name} · {b.startTime} – {b.endTime}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-sm text-green-700">
                          ${Number(b.totalAmount).toLocaleString("es-AR")}
                        </p>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          b.status === "CONFIRMADA"
                            ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}>
                          {b.status === "CONFIRMADA" ? "Confirmada" : "Pendiente pago"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
