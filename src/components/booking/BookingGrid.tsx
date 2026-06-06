"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { CourtAvailability } from "@/lib/availability";

interface Props {
  courts: CourtAvailability[];
  onSelect: (courtId: string, startTime: string, endTime: string, price: number) => void;
}

function timeToMinutes(t: string) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

export function BookingGrid({ courts, onSelect }: Props) {
  const [selected, setSelected] = useState<string | null>(null);

  if (courts.length === 0) {
    return (
      <div className="text-center py-16 text-muted-foreground">
        No hay turnos configurados para este día.
      </div>
    );
  }

  // Calcular rango de horas a mostrar
  const allSlots = courts.flatMap((c) => c.slots);
  if (allSlots.length === 0) return (
    <div className="text-center py-16 text-muted-foreground">
      No hay turnos para este día.
    </div>
  );

  const minMinutes = Math.min(...allSlots.map((s) => timeToMinutes(s.startTime)));
  const maxMinutes = Math.max(...allSlots.map((s) => timeToMinutes(s.endTime)));
  const totalMinutes = maxMinutes - minMinutes;

  // Columnas de hora para el header (cada 60 min)
  const hourLabels: number[] = [];
  for (let m = minMinutes; m <= maxMinutes; m += 60) {
    hourLabels.push(m);
  }

  function slotLeft(startTime: string) {
    return ((timeToMinutes(startTime) - minMinutes) / totalMinutes) * 100;
  }
  function slotWidth(startTime: string, endTime: string) {
    return ((timeToMinutes(endTime) - timeToMinutes(startTime)) / totalMinutes) * 100;
  }

  function handleSelect(courtId: string, slot: any, price: number) {
    if (!slot.available) return;
    const key = `${courtId}-${slot.startTime}`;
    setSelected(key);
    onSelect(courtId, slot.startTime, slot.endTime, price);
  }

  return (
    <div className="overflow-x-auto">
      <div style={{ minWidth: 640 }}>
        {/* Header de horas */}
        <div className="flex mb-1 ml-36">
          <div className="relative flex-1 h-6">
            {hourLabels.map((min) => (
              <span
                key={min}
                className="absolute text-xs text-muted-foreground"
                style={{ left: `${((min - minMinutes) / totalMinutes) * 100}%` }}
              >
                {String(Math.floor(min / 60)).padStart(2, "0")}
              </span>
            ))}
          </div>
        </div>

        {/* Filas por cancha */}
        <div className="space-y-2">
          {courts.map((court) => (
            <div key={court.courtId} className="flex items-center gap-3">
              {/* Nombre cancha */}
              <div className="w-36 shrink-0">
                <p className="font-medium text-sm truncate">{court.courtName}</p>
                <p className="text-xs text-muted-foreground">
                  ${Number(court.pricePerSlot).toLocaleString("es-AR")}
                </p>
              </div>

              {/* Timeline */}
              <div className="relative flex-1 h-14 bg-gray-100 rounded-lg overflow-hidden">
                {/* Líneas de hora */}
                {hourLabels.map((min) => (
                  <div
                    key={min}
                    className="absolute top-0 bottom-0 w-px bg-gray-200"
                    style={{ left: `${((min - minMinutes) / totalMinutes) * 100}%` }}
                  />
                ))}

                {/* Slots */}
                {court.slots.map((slot) => {
                  const key = `${court.courtId}-${slot.startTime}`;
                  const isSelected = selected === key;
                  const left = slotLeft(slot.startTime);
                  const width = slotWidth(slot.startTime, slot.endTime);

                  return (
                    <button
                      key={slot.startTime}
                      disabled={!slot.available}
                      onClick={() => handleSelect(court.courtId, slot, court.pricePerSlot)}
                      style={{ left: `${left}%`, width: `${width}%` }}
                      className={cn(
                        "absolute top-1 bottom-1 rounded-md text-xs font-medium transition-all flex flex-col items-center justify-center gap-0.5",
                        slot.available
                          ? isSelected
                            ? "bg-green-700 text-white ring-2 ring-green-500 ring-offset-1"
                            : "bg-green-100 text-green-800 hover:bg-green-200 border border-green-300"
                          : "bg-gray-300 text-gray-500 cursor-not-allowed"
                      )}
                    >
                      <span>{slot.startTime}</span>
                      {!slot.available && (
                        <span className="text-[10px] opacity-70">
                          {slot.reason === "booked" ? "Ocupado"
                            : slot.reason === "subscription" ? "Abono"
                            : slot.reason === "blocked" ? "Bloqueado"
                            : "Torneo"}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Leyenda */}
        <div className="flex gap-4 mt-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-green-100 border border-green-300 inline-block" />
            Disponible
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-green-700 inline-block" />
            Seleccionado
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-gray-300 inline-block" />
            Ocupado
          </span>
        </div>
      </div>
    </div>
  );
}
