import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";

import Link from "next/link";
import { MapPin, Phone, Clock, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface Props {
  params: Promise<{ slug: string }>;
}

const DAY_LABELS: Record<string, string> = {
  LUNES: "Lun",
  MARTES: "Mar",
  MIERCOLES: "Mié",
  JUEVES: "Jue",
  VIERNES: "Vie",
  SABADO: "Sáb",
  DOMINGO: "Dom",
};

export default async function ClubPublicPage({ params }: Props) {
  const { slug } = await params;

  const club = await prisma.club.findUnique({
    where: { slug },
    include: {
      courts: { where: { isActive: true }, orderBy: { order: "asc" } },
      schedules: { where: { isOpen: true } },
      tournaments: {
        where: { status: "INSCRIPCIONES_ABIERTAS" },
        take: 3,
      },
    },
  });

  if (!club) notFound();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <div className="bg-green-800 text-white">
        <div className="max-w-2xl mx-auto px-4 py-10">
          {club.logoUrl && (
            <img
              src={club.logoUrl}
              alt={club.name}
              className="w-16 h-16 rounded-full object-cover mb-4 border-2 border-green-600"
            />
          )}
          <h1 className="text-3xl font-bold">{club.name}</h1>
          {club.description && (
            <p className="text-green-200 mt-2 text-sm">{club.description}</p>
          )}
          <div className="flex flex-wrap gap-3 mt-4 text-sm text-green-200">
            {club.address && (
              <span className="flex items-center gap-1">
                <MapPin className="w-4 h-4" /> {club.address}
              </span>
            )}
            {club.phone && (
              <span className="flex items-center gap-1">
                <Phone className="w-4 h-4" /> {club.phone}
              </span>
            )}
          </div>
          <Link href={`/${slug}/reservar`} className="mt-6 inline-block">
            <Button className="bg-white text-green-800 hover:bg-green-50 font-semibold px-8">
              Reservar cancha
            </Button>
          </Link>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-8 space-y-8">
        {/* Courts */}
        <section>
          <h2 className="text-lg font-semibold mb-3">Canchas</h2>
          <div className="grid gap-3">
            {(club.courts as any[]).map((court) => (
              <div
                key={court.id}
                className="bg-white rounded-xl border p-4 flex items-center justify-between"
              >
                <div>
                  <p className="font-medium">{court.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {court.type === "CUBIERTA" ? "Cubierta" : "Descubierta"} ·{" "}
                    ${Number(court.pricePerSlot).toLocaleString("es-AR")} / turno
                  </p>
                </div>
                <Badge variant="secondary">
                  {club.slotDuration} min
                </Badge>
              </div>
            ))}
          </div>
        </section>

        {/* Schedule */}
        {club.schedules.length > 0 && (
          <section>
            <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <Clock className="w-4 h-4" /> Horarios
            </h2>
            <div className="bg-white rounded-xl border divide-y">
              {(club.schedules as any[]).map((s) => (
                <div key={s.id} className="flex justify-between px-4 py-3 text-sm">
                  <span className="text-muted-foreground">
                    {DAY_LABELS[s.dayOfWeek]}
                  </span>
                  <span className="font-medium">
                    {s.openTime} – {s.closeTime}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Open Tournaments */}
        {club.tournaments.length > 0 && (
          <section>
            <h2 className="text-lg font-semibold mb-3">Torneos abiertos</h2>
            <div className="grid gap-3">
              {(club.tournaments as any[]).map((t) => (
                <Link key={t.id} href={`/${slug}/torneos/${t.id}`}>
                  <div className="bg-white rounded-xl border p-4 flex items-center justify-between hover:shadow-sm transition-shadow">
                    <div>
                      <p className="font-medium">{t.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {t.type === "AMERICANO" ? "Americano" : "Liga"} ·{" "}
                        {t.entryFee === 0
                          ? "Gratis"
                          : `$${Number(t.entryFee).toLocaleString("es-AR")}`}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
