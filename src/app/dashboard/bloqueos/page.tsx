import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { BloqueosClient } from "./BloqueosClient";

export default async function BloqueosPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const dbUser = await prisma.user.findUnique({
    where: { supabaseId: user.id },
    include: { ownedClubs: { take: 1 } },
  });
  if (!dbUser?.ownedClubs[0]) redirect("/onboarding");

  const club = dbUser.ownedClubs[0];

  const [blocks, courts] = await Promise.all([
    prisma.block.findMany({
      where: { clubId: club.id, endAt: { gte: new Date() } },
      include: { court: true },
      orderBy: { startAt: "asc" },
    }),
    prisma.court.findMany({ where: { clubId: club.id, isActive: true }, orderBy: { order: "asc" } }),
  ]);

  return <BloqueosClient clubId={club.id} blocks={blocks as any[]} courts={courts as any[]} />;
}
