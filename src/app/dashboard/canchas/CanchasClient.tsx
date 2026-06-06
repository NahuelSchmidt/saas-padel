"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, ToggleLeft, ToggleRight } from "lucide-react";
import { useRouter } from "next/navigation";

interface Court {
  id: string;
  name: string;
  type: string;
  pricePerSlot: number;
  isActive: boolean;
  order: number;
  imageUrl?: string | null;
}

interface Props {
  clubId: string;
  courts: Court[];
}

const emptyForm = {
  name: "",
  type: "CUBIERTA",
  pricePerSlot: "",
};

export function CanchasClient({ clubId, courts: initialCourts }: Props) {
  const router = useRouter();
  const [courts, setCourts] = useState<Court[]>(initialCourts);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Court | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function openNew() {
    setEditing(null);
    setForm(emptyForm);
    setError("");
    setOpen(true);
  }

  function openEdit(court: Court) {
    setEditing(court);
    setForm({
      name: court.name,
      type: court.type,
      pricePerSlot: String(court.pricePerSlot),
    });
    setError("");
    setOpen(true);
  }

  async function handleSave() {
    if (!form.name || !form.pricePerSlot) {
      setError("Nombre y precio son obligatorios.");
      return;
    }
    setLoading(true);
    setError("");

    const body = {
      clubId,
      name: form.name,
      type: form.type,
      pricePerSlot: parseFloat(form.pricePerSlot),
      order: editing ? editing.order : courts.length,
    };

    const res = await fetch(
      editing ? `/api/courts/${editing.id}` : "/api/courts",
      {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }
    );

    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Error al guardar.");
      setLoading(false);
      return;
    }

    if (editing) {
      setCourts((prev) => prev.map((c) => (c.id === editing.id ? data : c)));
    } else {
      setCourts((prev) => [...prev, data]);
    }

    setOpen(false);
    setLoading(false);
    router.refresh();
  }

  async function toggleActive(court: Court) {
    const res = await fetch(`/api/courts/${court.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !court.isActive }),
    });
    if (res.ok) {
      const updated = await res.json();
      setCourts((prev) => prev.map((c) => (c.id === court.id ? updated : c)));
    }
  }

  async function handleDelete(court: Court) {
    if (!confirm(`¿Eliminar "${court.name}"? Esta acción no se puede deshacer.`)) return;
    const res = await fetch(`/api/courts/${court.id}`, { method: "DELETE" });
    if (res.ok) {
      setCourts((prev) => prev.filter((c) => c.id !== court.id));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Canchas</h2>
          <p className="text-muted-foreground text-sm">
            {courts.length} cancha{courts.length !== 1 ? "s" : ""} configurada{courts.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Button
          onClick={openNew}
          className="bg-green-700 hover:bg-green-800 text-white gap-2"
        >
          <Plus className="w-4 h-4" /> Nueva cancha
        </Button>
      </div>

      {courts.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed rounded-2xl text-muted-foreground">
          <p className="text-lg font-medium mb-2">No hay canchas todavía</p>
          <p className="text-sm mb-6">Agregá tu primera cancha para empezar a recibir reservas.</p>
          <Button onClick={openNew} className="bg-green-700 hover:bg-green-800 text-white gap-2">
            <Plus className="w-4 h-4" /> Agregar cancha
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {courts.map((court) => (
            <Card key={court.id} className={court.isActive ? "" : "opacity-60"}>
              <CardContent className="p-5 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-lg">{court.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {court.type === "CUBIERTA" ? "Cubierta" : "Descubierta"}
                    </p>
                  </div>
                  <Badge variant={court.isActive ? "default" : "secondary"}>
                    {court.isActive ? "Activa" : "Inactiva"}
                  </Badge>
                </div>

                <p className="text-2xl font-bold text-green-700">
                  ${Number(court.pricePerSlot).toLocaleString("es-AR")}
                  <span className="text-sm font-normal text-muted-foreground"> / turno</span>
                </p>

                <div className="flex gap-2 pt-1">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 gap-1"
                    onClick={() => openEdit(court)}
                  >
                    <Pencil className="w-3 h-3" /> Editar
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toggleActive(court)}
                    title={court.isActive ? "Desactivar" : "Activar"}
                  >
                    {court.isActive ? (
                      <ToggleRight className="w-4 h-4 text-green-600" />
                    ) : (
                      <ToggleLeft className="w-4 h-4" />
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(court)}
                    title="Eliminar"
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Dialog crear/editar */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Editar cancha" : "Nueva cancha"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <Label>Nombre</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Cancha 1"
              />
            </div>
            <div className="space-y-1">
              <Label>Tipo</Label>
              <select
                className="w-full border rounded-md px-3 py-2 text-sm"
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
              >
                <option value="CUBIERTA">Cubierta</option>
                <option value="DESCUBIERTA">Descubierta</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label>Precio por turno ($)</Label>
              <Input
                type="number"
                value={form.pricePerSlot}
                onChange={(e) => setForm({ ...form, pricePerSlot: e.target.value })}
                placeholder="5000"
                min="0"
              />
            </div>
            {error && <p className="text-destructive text-sm">{error}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button
              className="bg-green-700 hover:bg-green-800 text-white"
              onClick={handleSave}
              disabled={loading}
            >
              {loading ? "Guardando..." : "Guardar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
