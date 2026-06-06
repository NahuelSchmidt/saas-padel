# PadelBook — Setup

## 1. Variables de entorno

Copiar `.env.example` a `.env.local` y completar los valores:

```bash
cp .env.example .env.local
```

Variables necesarias:
- **Supabase**: Crear proyecto en supabase.com → Settings → API
- **Stripe**: Crear cuenta en stripe.com → Developers → API keys
- **Twilio**: Crear cuenta en twilio.com → Console → WhatsApp Sandbox
- **Resend**: Crear cuenta en resend.com → API Keys

## 2. Base de datos

```bash
# Generar cliente de Prisma
npx prisma generate

# Crear tablas en Supabase
npx prisma db push
```

## 3. Supabase Auth

En el dashboard de Supabase:
- Authentication → Providers → habilitar Email
- Authentication → URL Configuration → Site URL: `http://localhost:3000`

## 4. Correr en desarrollo

```bash
npm run dev
```

## 5. Multi-tenant local

Para probar subdominios localmente, agregar en `/etc/hosts`:
```
127.0.0.1 miclub.localhost
```

Luego acceder a `http://miclub.localhost:3000`

## Estructura del proyecto

```
src/
├── app/
│   ├── (auth)/login/          # Login
│   ├── (auth)/register/       # Registro
│   ├── dashboard/             # Panel del owner
│   │   ├── canchas/           # Gestión de canchas
│   │   ├── reservas/          # Calendario de reservas
│   │   ├── abonos/            # Turnos fijos semanales
│   │   ├── bloqueos/          # Bloquear horarios
│   │   ├── torneos/           # Torneos (Americano + Liga)
│   │   ├── jugadores/         # Lista de jugadores
│   │   └── configuracion/     # Config del club + WhatsApp
│   ├── [slug]/                # Páginas públicas del club
│   │   ├── page.tsx           # Landing del club
│   │   ├── reservar/          # Grid de disponibilidad
│   │   ├── torneos/           # Torneos públicos
│   │   ├── mis-reservas/      # Historial del jugador
│   │   └── mi-perfil/         # Perfil + WhatsApp
│   └── api/
│       ├── clubs/[clubId]/availability/   # Disponibilidad
│       ├── bookings/                      # CRUD reservas
│       ├── tournaments/                   # Torneos
│       └── webhooks/stripe/               # Webhooks de pago
├── components/
│   ├── booking/BookingGrid.tsx  # Grid de horarios por cancha
│   ├── dashboard/               # Componentes del panel
│   └── tournament/              # Componentes de torneos
├── lib/
│   ├── prisma.ts               # Cliente de Prisma
│   ├── availability.ts         # Lógica de disponibilidad
│   ├── supabase/               # Clientes de Supabase
│   └── tournament/
│       └── americano.ts        # Fixture + standings Americano
└── services/
    └── whatsapp.ts             # Notificaciones WhatsApp (Twilio)
```

## Algoritmo Americano

El fixture del torneo Americano usa rotación tipo Berger Table para garantizar que ningún jugador comparta pareja dos veces. Funciona con cualquier número par de jugadores ≥ 4.

Los standings se calculan por: puntos → diferencia de sets → diferencia de games.
