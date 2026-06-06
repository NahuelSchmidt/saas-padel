"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Trash2 } from "lucide-react";

const DAYS = [
  { value: "LUNES", label: "Lunes" },
  { value: "MARTES", label: "Martes" },
  { value: "MIERCOLES", label: "Miércoles" },
  { value: "JUEVES", label: "Jueves" },
  { value: "VIERNES", label: "Viernes" },
  { value: "SABADO", label: "Sábado" },
  { value: "DOMINGO", label: "Domingo" },
];

type Slot = { id?: string; startTime: string; endTime: string };
type SlotsMap = Record<string, Slot[]>;

function buildSlotsMap(timeSlots: any[]): SlotsMap {
  const map: SlotsMap = {};
  DAYS.forEach(({ value }) => { map[value] = []; });
  timeSlots.forEach((s: any) => {
    map[s.dayOfWeek]?.push({ id: s.id, startTime: s.startTime, endTime: s.endTime });
  });
  return map;
}

export function ConfigClient({ club }: { club: any }) {
  const [form, setForm] = useState({
    name: club.name ?? "",
    address: club.address ?? "",
    phone: club.phone ?? "",
    whatsappNumber: club.whatsappNumber ?? "",
    cancellationHours: String(club.cancellationHours ?? 2),
  });
  const [slots, setSlots] = useState<SlotsMap>(buildSlotsMap(club.timeSlots ?? []));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  function addSlot(day: string) {
    const existing = slots[day];
    const last = existing[existing.length - 1];
    // Sugerir siguiente turno de 90 min
    let startTime = "08:00";
    if (last) {
      startTime = last.endTime;
    }
    const [h, m] = startTime.split(":").map(Number);
    const endMinutes = h * 60 + m + 90;
    const endTime = `${String(Math.floor(endMinutes / 60)).padStart(2, "0")}:${String(endMinutes % 60).padStart(2, "0")}`;
    setSlots(prev => ({ ...prev, [day]: [...prev[day], { startTime, endTime }] }));
  }

  function removeSlot(day: string, idx: number) {
    setSlots(prev => ({ ...prev, [day]: prev[day].filter((_, i) => i !== idx) }));
  }

  function updateSlot(day: string, idx: number, field: "startTime" | "endTime", value: string) {
    setSlots(prev => {
      const updated = [...prev[day]];
      updated[idx] = { ...updated[idx], [field]: value };
      return { ...prev, [day]: updated };
    });
  }

  // Copiar turnos de un día a todos los días
  function copyToAll(day: string) {
    const source = slots[day];
    setSlots(prev => {
      const next = { ...prev };
      DAYS.forEach(({ value }) => {
        next[value] = source.map(s => ({ startTime: s.startTime, endTime: s.endTime }));
      });
      return next;
    });
  }

  async function handleSave() {
    setSaving(true);
    await Promise.all([
      fetch(`/api/clubs/${club.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, cancellationHours: parseInt(form.cancellationHours) }),
      }),
      fetch(`/api/clubs/${club.id}/time-slots`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slots }),
      }),
    ]);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  const publicUrl = typeof window !== "undefined" ? `${window.location.origin}/${club.slug}` : "";

  return (
    <div className="space-y-6 max-w-2xl">
      <h2 className="text-2xl font-bold">Configuración</h2>

      {/* Link público */}
      <Card className="border-green-200 bg-green-50">
        <CardHeader><CardTitle className="text-green-800 text-base">🔗 Link de reservas</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          <div className="flex items-center gap-2">
            <Input readOnly value={`${publicUrl}/reservar`} className="bg-white font-mono text-sm" />
            <Button variant="outline" size="sm" onClick={() => navigator.clipboard.writeText(`${publicUrl}/reservar`)}>
              Copiar
            </Button>
          </div>
          <div className="flex gap-3">
            <a href={publicUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-green-700 hover:underline">Ver página del club →</a>
            <a href={`${publicUrl}/reservar`} target="_blank" rel="noopener noreferrer" className="text-xs text-green-700 hover:underline">Ver reservas →</a>
          </div>
        </CardContent>
      </Card>

      {/* Datos del club */}
      <Card>
        <CardHeader><CardTitle>Datos del club</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1">
            <Label>Nombre</Label>
            <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="space-y-1">
            <Label>Dirección</Label>
            <Input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="Av. Siempreviva 742" />
          </div>
          <div className="space-y-1">
            <Label>Teléfono</Label>
            <Input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+54 11 1234-5678" />
          </div>
        </CardContent>
      </Card>

      {/* Turnos por día */}
      <Card>
        <CardHeader>
          <CardTitle>Turnos disponibles</CardTitle>
          <p className="text-sm text-muted-foreground">Agregá los turnos que ofrecés cada día. Podés copiar los de un día a todos.</p>
        </CardHeader>
        <CardContent className="space-y-6">
          {DAYS.map(({ value, label }) => (
            <div key={value}>
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-sm">{label}</h4>
                <div className="flex gap-2">
                  {slots[value].length > 0 && (
                    <Button variant="ghost" size="sm" className="text-xs text-muted-foreground h-7"
                      onClick={() => copyToAll(value)}>
                      Copiar a todos los días
                    </Button>
                  )}
                  <Button variant="outline" size="sm" className="h-7 gap-1 text-xs"
                    onClick={() => addSlot(value)}>
                    <Plus className="w-3 h-3" /> Agregar turno
                  </Button>
                </div>
              </div>

              {slots[value].length === 0 ? (
                <p className="text-xs text-muted-foreground italic">Sin turnos — cerrado este día</p>
              ) : (
                <div className="space-y-2">
                  {slots[value].map((slot, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <Input type="time" value={slot.startTime}
                        onChange={e => updateSlot(value, idx, "startTime", e.target.value)}
                        className="w-32 text-sm" />
                      <span className="text-muted-foreground text-sm">→</span>
                      <Input type="time" value={slot.endTime}
                        onChange={e => updateSlot(value, idx, "endTime", e.target.value)}
                        className="w-32 text-sm" />
                      <Button variant="ghost" size="icon" className="h-8 w-8"
                        onClick={() => removeSlot(value, idx)}>
                        <Trash2 className="w-3.5 h-3.5 text-destructive" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* WhatsApp */}
      <Card>
        <CardHeader><CardTitle>WhatsApp</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-1">
            <Label>Número del club</Label>
            <Input value={form.whatsappNumber} onChange={e => setForm({ ...form, whatsappNumber: e.target.value })} placeholder="+5491112345678" />
            <p className="text-xs text-muted-foreground">Con código de país, sin espacios.</p>
          </div>
        </CardContent>
      </Card>

      {/* Cancelaciones */}
      <Card>
        <CardHeader><CardTitle>Cancelaciones</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-1">
            <Label>Horas mínimas para cancelar con reembolso</Label>
            <Input type="number" value={form.cancellationHours} min="0"
              onChange={e => setForm({ ...form, cancellationHours: e.target.value })} />
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center gap-3 pb-10">
        <Button className="bg-green-700 hover:bg-green-800 text-white" onClick={handleSave} disabled={saving}>
          {saving ? "Guardando..." : "Guardar cambios"}
        </Button>
        {saved && <p className="text-green-600 text-sm font-medium">¡Guardado!</p>}
      </div>
    </div>
  );
}
