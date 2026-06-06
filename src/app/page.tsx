import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="min-h-screen bg-green-900 text-white flex flex-col">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 max-w-6xl mx-auto w-full">
        <h1 className="text-2xl font-bold">PadelBook</h1>
        <div className="flex gap-3">
          <Link href="/login">
            <Button variant="ghost" className="text-white hover:text-white hover:bg-green-800">
              Ingresar
            </Button>
          </Link>
          <Link href="/register">
            <Button className="bg-white text-green-900 hover:bg-green-100 font-semibold">
              Registrar mi club
            </Button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 py-20">
        <span className="bg-green-700 text-green-200 text-sm font-medium px-3 py-1 rounded-full mb-6">
          Gestión de canchas de pádel
        </span>
        <h2 className="text-5xl md:text-6xl font-bold leading-tight max-w-3xl">
          Tu club de pádel, organizado
        </h2>
        <p className="mt-6 text-green-200 text-lg max-w-xl leading-relaxed">
          Reservas online, torneos, abonos y notificaciones por WhatsApp.
          Todo en un solo lugar para vos y tus jugadores.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 mt-10">
          <Link href="/register">
            <Button className="bg-white text-green-900 hover:bg-green-100 font-semibold px-8 py-3 text-base h-auto">
              Empezar gratis
            </Button>
          </Link>
          <Link href="/login">
            <Button variant="outline" className="border-green-500 text-white hover:bg-green-800 px-8 py-3 text-base h-auto">
              Ver demo
            </Button>
          </Link>
        </div>
      </main>

      {/* Features */}
      <section className="bg-white text-gray-900 py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <h3 className="text-3xl font-bold text-center mb-12">Todo lo que necesita tu club</h3>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: "📅",
                title: "Reservas online",
                desc: "Tus jugadores reservan desde el celular. Ven disponibilidad en tiempo real por cancha y horario.",
              },
              {
                icon: "🏆",
                title: "Torneos",
                desc: "Organizá Americanos y Ligas. El sistema genera el fixture, rota parejas y actualiza la tabla solo.",
              },
              {
                icon: "📲",
                title: "WhatsApp",
                desc: "Confirmaciones, recordatorios y cancelaciones automáticas por WhatsApp para vos y tus jugadores.",
              },
              {
                icon: "🔄",
                title: "Abonos",
                desc: "Gestioná jugadores con turno fijo semanal. Se bloquean automáticamente cada semana.",
              },
              {
                icon: "💳",
                title: "Cobro online",
                desc: "Aceptá pagos con tarjeta al momento de la reserva. Sin ausentismo, sin excusas.",
              },
              {
                icon: "📊",
                title: "Dashboard",
                desc: "Mirá de un vistazo cuántas reservas tenés hoy, los ingresos de la semana y quiénes juegan.",
              },
            ].map((f) => (
              <div key={f.title} className="bg-gray-50 rounded-2xl p-6">
                <div className="text-3xl mb-3">{f.icon}</div>
                <h4 className="font-semibold text-lg mb-2">{f.title}</h4>
                <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-green-800 py-16 px-4 text-center">
        <h3 className="text-3xl font-bold text-white mb-4">
          Empezá hoy, es gratis
        </h3>
        <p className="text-green-200 mb-8">
          Registrá tu club en menos de 5 minutos.
        </p>
        <Link href="/register">
          <Button className="bg-white text-green-900 hover:bg-green-100 font-semibold px-10 py-3 text-base h-auto">
            Crear mi club
          </Button>
        </Link>
      </section>

      <footer className="bg-green-950 text-green-400 text-center py-6 text-sm">
        © 2026 PadelBook · Hecho para canchas de pádel
      </footer>
    </div>
  );
}
