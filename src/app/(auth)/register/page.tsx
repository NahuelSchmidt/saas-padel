"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState<"account" | "club">("account");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Step 1: cuenta
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Step 2: club
  const [clubName, setClubName] = useState("");
  const [clubSlug, setClubSlug] = useState("");
  const [clubPhone, setClubPhone] = useState("");

  function handleClubNameChange(val: string) {
    setClubName(val);
    setClubSlug(
      val
        .toLowerCase()
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "")
    );
  }

  async function handleAccountSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }
    setError("");
    setStep("club");
  }

  async function handleClubSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const supabase = createClient();

      // 1. Crear usuario en Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (authError) throw new Error(authError.message);
      if (!authData.user) throw new Error("No se pudo crear el usuario.");

      // 2. Crear usuario + club en la DB via API
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          supabaseId: authData.user.id,
          name,
          email,
          clubName,
          clubSlug,
          clubPhone,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Error al crear el club.");
      }

      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl border shadow-sm p-8 w-full max-w-sm space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-green-800">PadelBook</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {step === "account" ? "Creá tu cuenta" : "Datos de tu club"}
          </p>
        </div>

        {/* Indicador de paso */}
        <div className="flex gap-2">
          <div className="flex-1 h-1.5 rounded-full bg-green-700" />
          <div className={`flex-1 h-1.5 rounded-full ${step === "club" ? "bg-green-700" : "bg-gray-200"}`} />
        </div>

        {/* Step 1: Cuenta */}
        {step === "account" && (
          <form onSubmit={handleAccountSubmit} className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="name">Tu nombre</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Juan Pérez"
                required
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="juan@ejemplo.com"
                required
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="password">Contraseña</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                required
              />
            </div>
            {error && <p className="text-destructive text-sm">{error}</p>}
            <Button type="submit" className="w-full bg-green-700 hover:bg-green-800 text-white">
              Continuar
            </Button>
          </form>
        )}

        {/* Step 2: Club */}
        {step === "club" && (
          <form onSubmit={handleClubSubmit} className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="clubName">Nombre del club</Label>
              <Input
                id="clubName"
                value={clubName}
                onChange={(e) => handleClubNameChange(e.target.value)}
                placeholder="Club Pádel San Juan"
                required
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="clubSlug">URL del club</Label>
              <div className="flex items-center border rounded-md overflow-hidden">
                <span className="bg-gray-100 px-3 py-2 text-sm text-muted-foreground border-r">
                  padelbook.com/
                </span>
                <Input
                  id="clubSlug"
                  value={clubSlug}
                  onChange={(e) => setClubSlug(e.target.value)}
                  className="border-0 focus-visible:ring-0 rounded-none"
                  placeholder="mi-club"
                  required
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="clubPhone">Teléfono del club (opcional)</Label>
              <Input
                id="clubPhone"
                value={clubPhone}
                onChange={(e) => setClubPhone(e.target.value)}
                placeholder="+54 11 1234-5678"
              />
            </div>
            {error && <p className="text-destructive text-sm">{error}</p>}
            <Button
              type="submit"
              className="w-full bg-green-700 hover:bg-green-800 text-white"
              disabled={loading}
            >
              {loading ? "Creando tu club..." : "Crear club"}
            </Button>
            <button
              type="button"
              onClick={() => setStep("account")}
              className="w-full text-sm text-muted-foreground hover:underline"
            >
              Volver
            </button>
          </form>
        )}

        <p className="text-sm text-center text-muted-foreground">
          ¿Ya tenés cuenta?{" "}
          <Link href="/login" className="text-green-700 hover:underline font-medium">
            Ingresar
          </Link>
        </p>
      </div>
    </div>
  );
}
