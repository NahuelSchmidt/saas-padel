import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { CanchasClient } from "./CanchasClient";

export default async function CanchasPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const dbUser = await prisma.user.findUnique({
    where: { supabaseId: user.id },
    include: { ownedClubs: { take: 1 } },
  });

  if (!dbUser?.ownedClubs[0]) redirect("/onboarding");

  const club = dbUser.ownedClubs[0];

  const courts = await prisma.court.findMany({
    where: { clubId: club.id },
    orderBy: { order: "asc" },
  });

  return <CanchasClient clubId={club.id} courts={courts as any[]} />;
}
