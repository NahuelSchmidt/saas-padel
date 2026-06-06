import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { ConfigClient } from "./ConfigClient";

export default async function ConfiguracionPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const dbUser = await prisma.user.findUnique({
    where: { supabaseId: user.id },
    include: { ownedClubs: { include: { schedules: true, notifConfig: true }, take: 1 } },
  });
  if (!dbUser?.ownedClubs[0]) redirect("/onboarding");

  const club = dbUser.ownedClubs[0] as any;
  const timeSlots = await prisma.clubTimeSlot.findMany({
    where: { clubId: club.id },
    orderBy: [{ dayOfWeek: "asc" }, { order: "asc" }],
  });
  return <ConfigClient club={{ ...club, timeSlots }} />;
}
