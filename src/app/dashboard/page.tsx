import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { format, startOfDay, endOfDay } from "date-fns";
import { es } from "date-fns/locale";
import { CalendarDays, DollarSign, TrendingUp, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const dbUser = await prisma.user.findUnique({
    where: { supabaseId: user.id },
    include: { ownedClubs: { take: 1 } },
  });

  if (!dbUser?.ownedClubs[0]) {
    redirect("/onboarding");
  }

  const club = dbUser.ownedClubs[0];
  const today = new Date();

  const [todayBookings, weekBookings, totalPlayers] = await Promise.all([
    prisma.booking.findMany({
      where: {
        clubId: club.id,
        date: { gte: startOfDay(today), lte: endOfDay(today) },
        status: "CONFIRMADA",
      },
      include: { court: true, player: true },
      orderBy: [{ startTime: "asc" }],
    }),
    prisma.booking.aggregate({
      where: {
        clubId: club.id,
        status: "CONFIRMADA",
        date: {
          gte: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6),
          lte: endOfDay(today),
        },
      },
      _sum: { totalAmount: true },
      _count: true,
    }),
    prisma.clubMember.count({ where: { clubId: club.id } }),
  ]);

  const weekRevenue = Number(weekBookings._sum.totalAmount ?? 0);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Dashboard</h2>
        <p className="text-muted-foreground capitalize">
          {format(today, "EEEE d 'de' MMMM", { locale: es })}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground flex items-center gap-2">
              <CalendarDays className="w-4 h-4" /> Hoy
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{todayBookings.length}</p>
            <p className="text-xs text-muted-foreground">reservas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground flex items-center gap-2">
              <DollarSign className="w-4 h-4" /> Esta semana
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              ${weekRevenue.toLocaleString("es-AR")}
            </p>
            <p className="text-xs text-muted-foreground">ingresos</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground flex items-center gap-2">
              <TrendingUp className="w-4 h-4" /> Semana
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{weekBookings._count}</p>
            <p className="text-xs text-muted-foreground">reservas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground flex items-center gap-2">
              <Users className="w-4 h-4" /> Jugadores
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{totalPlayers}</p>
            <p className="text-xs text-muted-foreground">registrados</p>
          </CardContent>
        </Card>
      </div>

      {/* Today's bookings */}
      <Card>
        <CardHeader>
          <CardTitle>Reservas de hoy</CardTitle>
        </CardHeader>
        <CardContent>
          {todayBookings.length === 0 ? (
            <p className="text-muted-foreground text-sm py-4 text-center">
              No hay reservas para hoy.
            </p>
          ) : (
            <div className="divide-y">
              {(todayBookings as any[]).map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between py-3"
                >
                  <div>
                    <p className="font-medium text-sm">{b.player.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {b.court.name} · {b.startTime} – {b.endTime}
                    </p>
                  </div>
                  <p className="text-sm font-semibold">
                    ${Number(b.totalAmount).toLocaleString("es-AR")}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
