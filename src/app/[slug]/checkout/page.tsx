"use client";

import { useSearchParams, useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { format, parse } from "date-fns";
import { es } from "date-fns/locale";
import { ArrowLeft, Calendar, Clock, Plus, Trash2 } from "lucide-react";
import Link from "next/link";

export default function CheckoutPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const slug = params.slug as string;
  const courtId = searchParams.get("courtId") ?? "";
  const dateStr = searchParams.get("date") ?? "";
  const startTime = searchParams.get("startTime") ?? "";
  const endTime = searchParams.get("endTime") ?? "";

  const date = parse(dateStr, "yyyy-MM-dd", new Date());

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [extraPlayers, setExtraPlayers] = useState<{ name: string; phone: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function addPlayer() {
    if (extraPlayers.length >= 3) return;
    setExtraPlayers([...extraPlayers, { name: "", phone: "" }]);
  }

  function updatePlayer(idx: number, field: "name" | "phone", value: string) {
    setExtraPlayers(prev => prev.map((p, i) => i === idx ? { ...p, [field]: value } : p));
  }

  function removePlayer(idx: number) {
    setExtraPlayers(prev => prev.filter((_, i) => i !== idx));
  }

  async function handleConfirm() {
    if (!name) { setError("El nombre es obligatorio."); return; }
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug, courtId, date: dateStr, startTime, endTime,
          playerName: name,
          playerEmail: `guest-${Date.now()}@padelbook.app`,
          playerPhone: phone || null,
          supabaseId: null,
          additionalPlayers: extraPlayers.filter(p => p.name),
        }),
      });

      const data = await res.json();
      if (!res.ok) { setError(data.error || "Error al crear la reserva."); setLoading(false); return; }

      router.push(`/${slug}/confirmacion?bookingId=${data.id}`);
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-green-800 text-white px-4 py-5">
        <Link href={`/${slug}/reservar`} className="flex items-center gap-2 text-green-300 text-sm mb-3 hover:text-white">
          <ArrowLeft className="w-4 h-4" /> Volver
        </Link>
        <h1 className="text-lg font-bold">Confirmar reserva</h1>
      </div>

      <div className="max-w-md mx-auto px-4 py-6 space-y-4">
        {/* Resumen */}
        <div className="bg-white rounded-xl border p-4 space-y-2">
          <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Tu reserva</h2>
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="w-4 h-4 text-green-700" />
            <span className="capitalize">{format(date, "EEEE d 'de' MMMM yyyy", { locale: es })}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Clock className="w-4 h-4 text-green-700" />
            <span>{startTime} – {endTime}</span>
          </div>
        </div>

        {/* Solo nombre y WhatsApp */}
        <div className="bg-white rounded-xl border p-4 space-y-4">
          <h2 className="font-semibold">Tus datos</h2>
          <div className="space-y-1">
            <Label>Nombre y apellido *</Label>
            <Input value={name} onChange={e => setName(e.target.value)} placeholder="Juan Pérez" />
          </div>
          <div className="space-y-1">
            <Label>WhatsApp <span className="text-muted-foreground font-normal">(para recordatorios)</span></Label>
            <Input value={phone} onChange={e => setPhone(e.target.value)} placeholder="+5491112345678" />
          </div>
        </div>

        {/* Jugadores adicionales */}
        <div className="bg-white rounded-xl border p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Otros jugadores</h2>
            {extraPlayers.length < 3 && (
              <Button variant="outline" size="sm" onClick={addPlayer} className="gap-1 text-xs h-7">
                <Plus className="w-3 h-3" /> Agregar
              </Button>
            )}
          </div>
          {extraPlayers.length === 0 ? (
            <p className="text-sm text-muted-foreground">Opcional — podés agregar hasta 3 jugadores más.</p>
          ) : (
            <div className="space-y-3">
              {extraPlayers.map((p, idx) => (
                <div key={idx} className="flex gap-2 items-start">
                  <div className="flex-1 space-y-2">
                    <Input placeholder="Nombre" value={p.name} onChange={e => updatePlayer(idx, "name", e.target.value)} />
                    <Input placeholder="WhatsApp (opcional)" value={p.phone} onChange={e => updatePlayer(idx, "phone", e.target.value)} />
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => removePlayer(idx)} className="mt-1">
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {error && <p className="text-destructive text-sm">{error}</p>}

        <Button
          className="w-full bg-green-700 hover:bg-green-800 text-white h-12 text-base mb-8"
          onClick={handleConfirm}
          disabled={loading}
        >
          {loading ? "Reservando..." : "Confirmar reserva"}
        </Button>
      </div>
    </div>
  );
}
