import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { CheckCircle, Calendar, Clock, MapPin } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ bookingId?: string }>;
}

export default async function ConfirmacionPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { bookingId } = await searchParams;

  if (!bookingId) notFound();

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { court: true, player: true, club: true, additionalPlayers: true },
  });

  if (!booking) notFound();

  const b = booking as any;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="bg-green-800 text-white px-4 py-6 text-center">
        <CheckCircle className="w-12 h-12 mx-auto mb-2 text-green-300" />
        <h1 className="text-xl font-bold">¡Reserva confirmada!</h1>
        <p className="text-green-300 text-sm mt-1">{b.club.name}</p>
      </div>

      <div className="max-w-md mx-auto px-4 py-8 space-y-4 flex-1">
        <div className="bg-white rounded-xl border p-5 space-y-4">
          <h2 className="font-semibold text-lg">{b.court.name}</h2>

          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-3 text-muted-foreground">
              <Calendar className="w-4 h-4 text-green-700 shrink-0" />
              <span className="capitalize">
                {format(new Date(b.date), "EEEE d 'de' MMMM yyyy", { locale: es })}
              </span>
            </div>
            <div className="flex items-center gap-3 text-muted-foreground">
              <Clock className="w-4 h-4 text-green-700 shrink-0" />
              <span>{b.startTime} – {b.endTime}</span>
            </div>
            {b.club.address && (
              <div className="flex items-center gap-3 text-muted-foreground">
                <MapPin className="w-4 h-4 text-green-700 shrink-0" />
                <span>{b.club.address}</span>
              </div>
            )}
          </div>

          <div className="border-t pt-3 flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Total</span>
            <span className="font-bold text-green-700 text-lg">
              ${Number(b.totalAmount).toLocaleString("es-AR")}
            </span>
          </div>
        </div>

        {/* Jugadores */}
        <div className="bg-white rounded-xl border p-4 space-y-2">
          <h3 className="font-medium text-sm">Jugadores</h3>
          <div className="space-y-1 text-sm text-muted-foreground">
            <p>👤 {b.player.name} (vos)</p>
            {b.additionalPlayers.map((p: any) => (
              <p key={p.id}>👤 {p.name}</p>
            ))}
          </div>
        </div>

        {/* Agregar al calendario */}
        <a
          href={`https://calendar.google.com/calendar/render?action=TEMPLATE&text=Pádel+${encodeURIComponent(b.court.name)}&dates=${format(new Date(b.date), "yyyyMMdd")}T${b.startTime.replace(":", "")}00/${format(new Date(b.date), "yyyyMMdd")}T${b.endTime.replace(":", "")}00&details=${encodeURIComponent(b.club.name)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Button variant="outline" className="w-full gap-2">
            <Calendar className="w-4 h-4" /> Agregar a Google Calendar
          </Button>
        </a>

        <Link href={`/${slug}/reservar`}>
          <Button variant="ghost" className="w-full text-muted-foreground">
            Hacer otra reserva
          </Button>
        </Link>
      </div>
    </div>
  );
}
