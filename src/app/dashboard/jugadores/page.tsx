import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Users } from "lucide-react";

export default async function JugadoresPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const dbUser = await prisma.user.findUnique({
    where: { supabaseId: user.id },
    include: { ownedClubs: { take: 1 } },
  });
  if (!dbUser?.ownedClubs[0]) redirect("/onboarding");

  const club = dbUser.ownedClubs[0];

  const members = await prisma.clubMember.findMany({
    where: { clubId: club.id },
    include: {
      user: {
        include: {
          bookings: { where: { clubId: club.id }, select: { id: true } },
        },
      },
    },
    orderBy: { joinedAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Jugadores</h2>
        <p className="text-muted-foreground text-sm">{members.length} jugador{members.length !== 1 ? "es" : ""} registrado{members.length !== 1 ? "s" : ""}</p>
      </div>

      {members.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed rounded-2xl text-muted-foreground">
          <Users className="w-8 h-8 mx-auto mb-3 opacity-30" />
          <p className="text-lg font-medium">No hay jugadores todavía</p>
          <p className="text-sm mt-1">Los jugadores aparecen aquí cuando se registran y hacen su primera reserva.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border divide-y">
          {(members as any[]).map((m) => (
            <div key={m.id} className="px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-green-100 text-green-800 flex items-center justify-center font-semibold text-sm">
                  {m.user.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-medium text-sm">{m.user.name}</p>
                  <p className="text-xs text-muted-foreground">{m.user.email}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium">{m.user.bookings.length} reserva{m.user.bookings.length !== 1 ? "s" : ""}</p>
                <p className="text-xs text-muted-foreground">
                  Desde {format(new Date(m.joinedAt), "MMM yyyy", { locale: es })}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
