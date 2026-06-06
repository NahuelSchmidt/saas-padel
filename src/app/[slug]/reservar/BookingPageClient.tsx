"use client";

import { useState, useEffect } from "react";
import { format, addDays, startOfToday } from "date-fns";
import { es } from "date-fns/locale";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BookingGrid } from "@/components/booking/BookingGrid";
import type { CourtAvailability } from "@/lib/availability";

interface Props {
  club: { id: string; name: string; slug: string };
}

const DAYS_AHEAD = 14;

export function BookingPageClient({ club }: Props) {
  const today = startOfToday();
  const [date, setDate] = useState(today);
  const [courts, setCourts] = useState<CourtAvailability[]>([]);
  const [loading, setLoading] = useState(true);
  const [selection, setSelection] = useState<{
    courtId: string; courtName: string; startTime: string; endTime: string; price: number;
  } | null>(null);

  async function fetchAvailability(d: Date) {
    setLoading(true);
    setSelection(null);
    try {
      const res = await fetch(
        `/api/clubs/${club.id}/availability?date=${format(d, "yyyy-MM-dd")}`
      );
      setCourts(await res.json());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchAvailability(date); }, []);

  function changeDate(delta: number) {
    const next = addDays(date, delta);
    if (next < today || next > addDays(today, DAYS_AHEAD)) return;
    setDate(next);
    fetchAvailability(next);
  }

  const isToday = format(date, "yyyy-MM-dd") === format(today, "yyyy-MM-dd");

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-green-800 text-white px-4 py-5">
        <h1 className="text-lg font-bold">{club.name}</h1>
        <p className="text-green-300 text-sm">Elegí tu turno</p>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-4">
        {/* Selector de fecha — chips scrolleables */}
        <div className="bg-white rounded-xl border p-3">
          <div className="flex items-center gap-2 mb-3">
            <Button variant="ghost" size="icon" onClick={() => changeDate(-1)} disabled={isToday}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="font-semibold text-sm flex-1 text-center capitalize">
              {format(date, "EEEE d 'de' MMMM", { locale: es })}
            </span>
            <Button variant="ghost" size="icon" onClick={() => changeDate(1)}
              disabled={date >= addDays(today, DAYS_AHEAD)}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>

          {/* Chips de días */}
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {Array.from({ length: DAYS_AHEAD + 1 }, (_, i) => addDays(today, i)).map((d) => {
              const active = format(d, "yyyy-MM-dd") === format(date, "yyyy-MM-dd");
              return (
                <button
                  key={d.toISOString()}
                  onClick={() => { setDate(d); fetchAvailability(d); }}
                  className={`shrink-0 flex flex-col items-center px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                    active
                      ? "bg-green-700 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  <span className="capitalize">{format(d, "EEE", { locale: es })}</span>
                  <span className="text-base font-bold">{format(d, "d")}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Grid */}
        <div className="bg-white rounded-xl border p-4">
          {loading ? (
            <div className="text-center py-12 text-muted-foreground text-sm">
              Cargando disponibilidad...
            </div>
          ) : (
            <BookingGrid
              courts={courts}
              onSelect={(courtId, startTime, endTime, price) => {
                const courtName = courts.find(c => c.courtId === courtId)?.courtName ?? "";
                setSelection({ courtId, courtName, startTime, endTime, price });
              }}
            />
          )}
        </div>
      </div>

      {/* Barra de confirmación */}
      {selection && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg p-4 flex items-center gap-4 z-50">
          <div className="flex-1">
            <p className="font-semibold text-sm">{selection.courtName}</p>
            <p className="text-xs text-muted-foreground">
              {selection.startTime} – {selection.endTime} ·{" "}
              <span className="font-medium text-green-700">
                ${selection.price.toLocaleString("es-AR")}
              </span>
            </p>
          </div>
          <Button
            className="bg-green-700 hover:bg-green-800 text-white px-6"
            onClick={() => {
              const params = new URLSearchParams({
                courtId: selection.courtId,
                date: format(date, "yyyy-MM-dd"),
                startTime: selection.startTime,
                endTime: selection.endTime,
              });
              window.location.href = `/${club.slug}/checkout?${params}`;
            }}
          >
            Confirmar reserva →
          </Button>
        </div>
      )}
    </div>
  );
}
