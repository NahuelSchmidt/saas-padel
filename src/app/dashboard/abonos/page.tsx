import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { AbonosClient } from "./AbonosClient";

export default async function AbonosPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const dbUser = await prisma.user.findUnique({
    where: { supabaseId: user.id },
    include: { ownedClubs: { take: 1 } },
  });
  if (!dbUser?.ownedClubs[0]) redirect("/onboarding");

  const club = dbUser.ownedClubs[0];

  const [abonos, courts, players] = await Promise.all([
    prisma.subscription.findMany({
      where: { clubId: club.id },
      include: { court: true, player: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.court.findMany({ where: { clubId: club.id, isActive: true }, orderBy: { order: "asc" } }),
    prisma.clubMember.findMany({ where: { clubId: club.id }, include: { user: true } }),
  ]);

  return (
    <AbonosClient
      clubId={club.id}
      abonos={abonos as any[]}
      courts={courts as any[]}
      players={players.map((m: any) => m.user)}
    />
  );
}
