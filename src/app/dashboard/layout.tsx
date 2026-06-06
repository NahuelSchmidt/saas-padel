import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  LayoutDashboard,
  Grid2x2,
  CalendarDays,
  Users,
  Lock,
  Trophy,
  Settings,
  Repeat,
} from "lucide-react";

const NAV = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/dashboard/canchas", icon: Grid2x2, label: "Canchas" },
  { href: "/dashboard/reservas", icon: CalendarDays, label: "Reservas" },
  { href: "/dashboard/abonos", icon: Repeat, label: "Abonos" },
  { href: "/dashboard/bloqueos", icon: Lock, label: "Bloqueos" },
  { href: "/dashboard/torneos", icon: Trophy, label: "Torneos" },
  { href: "/dashboard/jugadores", icon: Users, label: "Jugadores" },
  { href: "/dashboard/configuracion", icon: Settings, label: "Config." },
];

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="hidden md:flex flex-col w-56 bg-green-900 text-white min-h-screen py-6">
        <div className="px-4 mb-8">
          <h1 className="text-xl font-bold text-white">PadelBook</h1>
          <p className="text-green-400 text-xs mt-0.5">Panel de control</p>
        </div>
        <nav className="flex flex-col gap-1 px-2">
          {NAV.map(({ href, icon: Icon, label }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-green-200 hover:bg-green-800 hover:text-white transition-colors"
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </Link>
          ))}
        </nav>
      </aside>

      {/* Main */}
      <main className="flex-1 p-6">{children}</main>

      {/* Mobile bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-green-900 text-white flex md:hidden justify-around py-2 z-40">
        {NAV.slice(0, 5).map(({ href, icon: Icon, label }) => (
          <Link
            key={href}
            href={href}
            className="flex flex-col items-center gap-0.5 text-green-300 hover:text-white text-xs"
          >
            <Icon className="w-5 h-5" />
            <span>{label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
