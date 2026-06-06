"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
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

export function AbonosClient({ clubId, abonos: initial, courts, players }: any) {
  const [abonos, setAbonos] = useState(initial);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    playerId: "", courtId: "", dayOfWeek: "LUNES",
    startTime: "08:00", endTime: "09:30", startDate: "",
  });

  async function handleSave() {
    if (!form.playerId || !form.courtId || !form.startDate) {
      setError("Completá todos los campos.");
      return;
    }
    setLoading(true);
    const res = await fetch("/api/abonos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, clubId }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error); setLoading(false); return; }
    setAbonos((p: any[]) => [data, ...p]);
    setOpen(false);
    setLoading(false);
  }

  async function handleDelete(id: string) {
    if (!confirm("¿Eliminar este abono?")) return;
    await fetch(`/api/abonos/${id}`, { method: "DELETE" });
    setAbonos((p: any[]) => p.filter((a) => a.id !== id));
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Abonos</h2>
          <p className="text-muted-foreground text-sm">Turnos fijos semanales</p>
        </div>
        <Button onClick={() => { setError(""); setOpen(true); }} className="bg-green-700 hover:bg-green-800 text-white gap-2">
          <Plus className="w-4 h-4" /> Nuevo abono
        </Button>
      </div>

      {abonos.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed rounded-2xl text-muted-foreground">
          <p className="text-lg font-medium mb-2">No hay abonos</p>
          <p className="text-sm">Los abonos bloquean un horario fijo cada semana para un jugador.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border divide-y">
          {abonos.map((a: any) => (
            <div key={a.id} className="px-4 py-3 flex items-center justify-between">
              <div>
                <p className="font-medium text-sm">{a.player.name}</p>
                <p className="text-xs text-muted-foreground">
                  {a.court.name} · {DAYS.find(d => d.value === a.dayOfWeek)?.label} {a.startTime}–{a.endTime}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={a.isActive ? "default" : "secondary"}>
                  {a.isActive ? "Activo" : "Inactivo"}
                </Badge>
                <Button variant="ghost" size="icon" onClick={() => handleDelete(a.id)}>
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Nuevo abono</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <Label>Jugador</Label>
              <select className="w-full border rounded-md px-3 py-2 text-sm" value={form.playerId}
                onChange={e => setForm({ ...form, playerId: e.target.value })}>
                <option value="">Seleccionar jugador</option>
                {players.map((p: any) => <option key={p.id} value={p.id}>{p.name} ({p.email})</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <Label>Cancha</Label>
              <select className="w-full border rounded-md px-3 py-2 text-sm" value={form.courtId}
                onChange={e => setForm({ ...form, courtId: e.target.value })}>
                <option value="">Seleccionar cancha</option>
                {courts.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <Label>Día de la semana</Label>
              <select className="w-full border rounded-md px-3 py-2 text-sm" value={form.dayOfWeek}
                onChange={e => setForm({ ...form, dayOfWeek: e.target.value })}>
                {DAYS.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Hora inicio</Label>
                <Input type="time" value={form.startTime} onChange={e => setForm({ ...form, startTime: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label>Hora fin</Label>
                <Input type="time" value={form.endTime} onChange={e => setForm({ ...form, endTime: e.target.value })} />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Fecha inicio</Label>
              <Input type="date" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} />
            </div>
            {error && <p className="text-destructive text-sm">{error}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button className="bg-green-700 hover:bg-green-800 text-white" onClick={handleSave} disabled={loading}>
              {loading ? "Guardando..." : "Guardar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
