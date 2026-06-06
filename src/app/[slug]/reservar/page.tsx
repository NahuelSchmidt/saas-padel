import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { BookingPageClient } from "./BookingPageClient";

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function ReservarPage({ params }: Props) {
  const { slug } = await params;

  const club = await prisma.club.findUnique({
    where: { slug },
    include: {
      courts: { where: { isActive: true }, orderBy: { order: "asc" } },
      schedules: true,
    },
  });

  if (!club) notFound();

  return <BookingPageClient club={club} />;
}
