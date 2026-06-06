import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { TorneosClient } from "./TorneosClient";

export default async function TorneosPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const dbUser = await prisma.user.findUnique({
    where: { supabaseId: user.id },
    include: { ownedClubs: { take: 1 } },
  });
  if (!dbUser?.ownedClubs[0]) redirect("/onboarding");

  const club = dbUser.ownedClubs[0];

  const tournaments = await prisma.tournament.findMany({
    where: { clubId: club.id },
    include: { _count: { select: { registrations: true } } },
    orderBy: { createdAt: "desc" },
  });

  return <TorneosClient clubId={club.id} tournaments={tournaments as any[]} />;
}
