"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Plus, Trophy, Users } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  BORRADOR: { label: "Borrador", color: "secondary" },
  INSCRIPCIONES_ABIERTAS: { label: "Inscripciones abiertas", color: "default" },
  EN_CURSO: { label: "En curso", color: "default" },
  FINALIZADO: { label: "Finalizado", color: "secondary" },
};

const emptyForm = {
  name: "", type: "AMERICANO", eventDate: "", maxParticipants: "16",
  entryFee: "0", matchDuration: "16", description: "",
};

export function TorneosClient({ clubId, tournaments: initial }: any) {
  const [tournaments, setTournaments] = useState(initial);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState(emptyForm);

  async function handleSave() {
    if (!form.name || !form.eventDate) { setError("Nombre y fecha son obligatorios."); return; }
    setLoading(true);
    const res = await fetch("/api/tournaments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, clubId, maxParticipants: parseInt(form.maxParticipants), entryFee: parseFloat(form.entryFee), matchDuration: parseInt(form.matchDuration) }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error); setLoading(false); return; }
    setTournaments((p: any[]) => [data, ...p]);
    setOpen(false);
    setLoading(false);
    setForm(emptyForm);
  }

  async function changeStatus(id: string, status: string) {
    const res = await fetch(`/api/tournaments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const data = await res.json();
      setTournaments((p: any[]) => p.map((t) => (t.id === id ? { ...t, status: data.status } : t)));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Torneos</h2>
          <p className="text-muted-foreground text-sm">{tournaments.length} torneo{tournaments.length !== 1 ? "s" : ""}</p>
        </div>
        <Button onClick={() => { setError(""); setForm(emptyForm); setOpen(true); }} className="bg-green-700 hover:bg-green-800 text-white gap-2">
          <Plus className="w-4 h-4" /> Nuevo torneo
        </Button>
      </div>

      {tournaments.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed rounded-2xl text-muted-foreground">
          <Trophy className="w-8 h-8 mx-auto mb-3 opacity-30" />
          <p className="text-lg font-medium mb-2">No hay torneos todavía</p>
          <p className="text-sm">Creá un Americano o una Liga para empezar.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {tournaments.map((t: any) => {
            const s = STATUS_LABELS[t.status] ?? STATUS_LABELS.BORRADOR;
            return (
              <div key={t.id} className="bg-white rounded-xl border p-5 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold">{t.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {t.type === "AMERICANO" ? "Americano" : "Liga"} · {t.matchDuration} min/partido
                    </p>
                  </div>
                  <Badge variant={s.color as any}>{s.label}</Badge>
                </div>

                <div className="flex gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    {t._count.registrations}/{t.maxParticipants}
                  </span>
                  {t.eventDate && (
                    <span>{format(new Date(t.eventDate), "d MMM yyyy", { locale: es })}</span>
                  )}
                  <span>{t.entryFee > 0 ? `$${Number(t.entryFee).toLocaleString("es-AR")}` : "Gratis"}</span>
                </div>

                <div className="flex gap-2">
                  {t.status === "BORRADOR" && (
                    <Button size="sm" variant="outline" className="text-xs" onClick={() => changeStatus(t.id, "INSCRIPCIONES_ABIERTAS")}>
                      Abrir inscripciones
                    </Button>
                  )}
                  {t.status === "INSCRIPCIONES_ABIERTAS" && (
                    <Button size="sm" variant="outline" className="text-xs" onClick={() => changeStatus(t.id, "EN_CURSO")}>
                      Iniciar torneo
                    </Button>
                  )}
                  {t.status === "EN_CURSO" && (
                    <Button size="sm" variant="outline" className="text-xs" onClick={() => changeStatus(t.id, "FINALIZADO")}>
                      Finalizar
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Nuevo torneo</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <Label>Nombre</Label>
              <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Americano de verano" />
            </div>
            <div className="space-y-1">
              <Label>Tipo</Label>
              <select className="w-full border rounded-md px-3 py-2 text-sm" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                <option value="AMERICANO">Americano (evento de una tarde)</option>
                <option value="LIGA">Liga (semanal)</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label>Fecha del evento</Label>
              <Input type="date" value={form.eventDate} onChange={e => setForm({ ...form, eventDate: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Máx. participantes</Label>
                <Input type="number" value={form.maxParticipants} onChange={e => setForm({ ...form, maxParticipants: e.target.value })} min="4" />
              </div>
              <div className="space-y-1">
                <Label>Min. por partido</Label>
                <Input type="number" value={form.matchDuration} onChange={e => setForm({ ...form, matchDuration: e.target.value })} min="10" />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Inscripción ($) — 0 para gratis</Label>
              <Input type="number" value={form.entryFee} onChange={e => setForm({ ...form, entryFee: e.target.value })} min="0" />
            </div>
            {error && <p className="text-destructive text-sm">{error}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button className="bg-green-700 hover:bg-green-800 text-white" onClick={handleSave} disabled={loading}>
              {loading ? "Creando..." : "Crear torneo"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
