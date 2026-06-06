"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Plus, Trash2, Lock } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export function BloqueosClient({ clubId, blocks: initial, courts }: any) {
  const [blocks, setBlocks] = useState(initial);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    courtId: "", startAt: "", endAt: "", reason: "",
  });

  async function handleSave() {
    if (!form.courtId || !form.startAt || !form.endAt) {
      setError("Cancha, fecha/hora inicio y fin son obligatorios.");
      return;
    }
    setLoading(true);
    const res = await fetch("/api/bloqueos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, clubId }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error); setLoading(false); return; }
    setBlocks((p: any[]) => [...p, data].sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime()));
    setOpen(false);
    setLoading(false);
  }

  async function handleDelete(id: string) {
    if (!confirm("¿Eliminar este bloqueo?")) return;
    await fetch(`/api/bloqueos/${id}`, { method: "DELETE" });
    setBlocks((p: any[]) => p.filter((b) => b.id !== id));
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Bloqueos</h2>
          <p className="text-muted-foreground text-sm">Bloqueá franjas horarias por torneo, mantenimiento u otro motivo</p>
        </div>
        <Button onClick={() => { setError(""); setForm({ courtId: "", startAt: "", endAt: "", reason: "" }); setOpen(true); }}
          className="bg-green-700 hover:bg-green-800 text-white gap-2">
          <Plus className="w-4 h-4" /> Nuevo bloqueo
        </Button>
      </div>

      {blocks.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed rounded-2xl text-muted-foreground">
          <Lock className="w-8 h-8 mx-auto mb-3 opacity-30" />
          <p className="text-lg font-medium mb-2">No hay bloqueos activos</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border divide-y">
          {blocks.map((b: any) => (
            <div key={b.id} className="px-4 py-3 flex items-center justify-between">
              <div>
                <p className="font-medium text-sm">{b.court.name}</p>
                <p className="text-xs text-muted-foreground">
                  {format(new Date(b.startAt), "dd/MM/yyyy HH:mm")} → {format(new Date(b.endAt), "dd/MM/yyyy HH:mm")}
                  {b.reason && ` · ${b.reason}`}
                </p>
              </div>
              <Button variant="ghost" size="icon" onClick={() => handleDelete(b.id)}>
                <Trash2 className="w-4 h-4 text-destructive" />
              </Button>
            </div>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Nuevo bloqueo</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <Label>Cancha</Label>
              <select className="w-full border rounded-md px-3 py-2 text-sm" value={form.courtId}
                onChange={e => setForm({ ...form, courtId: e.target.value })}>
                <option value="">Seleccionar cancha</option>
                {courts.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <Label>Inicio</Label>
              <Input type="datetime-local" value={form.startAt} onChange={e => setForm({ ...form, startAt: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>Fin</Label>
              <Input type="datetime-local" value={form.endAt} onChange={e => setForm({ ...form, endAt: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>Motivo (opcional)</Label>
              <Input value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} placeholder="Torneo, mantenimiento..." />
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
