import twilio from "twilio";
import { format } from "date-fns";
import { es } from "date-fns/locale";

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

const FROM = process.env.TWILIO_WHATSAPP_FROM!;

function toWhatsApp(phone: string) {
  const clean = phone.replace(/\s/g, "");
  return clean.startsWith("whatsapp:") ? clean : `whatsapp:${clean}`;
}

async function send(to: string, body: string) {
  if (!to) return;
  try {
    await client.messages.create({ from: FROM, to: toWhatsApp(to), body });
  } catch (err) {
    console.error("[WhatsApp] Error sending message:", err);
  }
}

// ─── Booking notifications ────────────────────────────────────────────────────

export async function sendBookingConfirmation(params: {
  to: string;
  clubName: string;
  courtName: string;
  date: Date;
  startTime: string;
  endTime: string;
}) {
  const dateStr = format(params.date, "EEEE d 'de' MMMM", { locale: es });
  await send(
    params.to,
    `✅ *Reserva confirmada en ${params.clubName}*\n\n` +
      `📍 ${params.courtName}\n` +
      `📅 ${dateStr}\n` +
      `⏰ ${params.startTime} - ${params.endTime}\n\n` +
      `¡Nos vemos en la cancha! 🎾`
  );
}

export async function sendBookingReminder(params: {
  to: string;
  clubName: string;
  courtName: string;
  date: Date;
  startTime: string;
  hoursAhead: number;
}) {
  const dateStr = format(params.date, "EEEE d 'de' MMMM", { locale: es });
  await send(
    params.to,
    `⏰ *Recordatorio - ${params.clubName}*\n\n` +
      `Tenés tu reserva en ${params.hoursAhead} hora${params.hoursAhead > 1 ? "s" : ""}:\n\n` +
      `📍 ${params.courtName}\n` +
      `📅 ${dateStr} a las ${params.startTime}\n\n` +
      `¡A calentar! 🎾`
  );
}

export async function sendBookingCancellation(params: {
  to: string;
  clubName: string;
  courtName: string;
  date: Date;
  startTime: string;
  reason?: string;
  refunded?: boolean;
}) {
  const dateStr = format(params.date, "EEEE d 'de' MMMM", { locale: es });
  let msg =
    `❌ *Reserva cancelada - ${params.clubName}*\n\n` +
    `${params.courtName} - ${dateStr} ${params.startTime}`;
  if (params.reason) msg += `\n\nMotivo: ${params.reason}`;
  if (params.refunded) msg += `\n\n💰 El pago será reintegrado en los próximos días.`;
  await send(params.to, msg);
}

// ─── Owner notifications ──────────────────────────────────────────────────────

export async function sendOwnerNewBooking(params: {
  to: string;
  playerName: string;
  courtName: string;
  date: Date;
  startTime: string;
}) {
  const dateStr = format(params.date, "dd/MM/yyyy", { locale: es });
  await send(
    params.to,
    `🆕 *Nueva reserva*\n\n` +
      `👤 ${params.playerName}\n` +
      `📍 ${params.courtName}\n` +
      `📅 ${dateStr} a las ${params.startTime}`
  );
}

export async function sendOwnerCancellation(params: {
  to: string;
  playerName: string;
  courtName: string;
  date: Date;
  startTime: string;
}) {
  const dateStr = format(params.date, "dd/MM/yyyy", { locale: es });
  await send(
    params.to,
    `❌ *Cancelación de reserva*\n\n` +
      `👤 ${params.playerName} canceló su reserva:\n` +
      `📍 ${params.courtName}\n` +
      `📅 ${dateStr} a las ${params.startTime}`
  );
}

export async function sendOwnerDailySummary(params: {
  to: string;
  clubName: string;
  date: Date;
  bookings: Array<{ courtName: string; startTime: string; playerName: string }>;
}) {
  const dateStr = format(params.date, "EEEE d 'de' MMMM", { locale: es });
  const lines = params.bookings
    .map((b) => `  • ${b.startTime} - ${b.courtName} (${b.playerName})`)
    .join("\n");
  const body =
    params.bookings.length === 0
      ? `📋 *Resumen del día - ${params.clubName}*\n\n${dateStr}\n\nNo hay reservas para hoy.`
      : `📋 *Resumen del día - ${params.clubName}*\n\n${dateStr}\n\n${params.bookings.length} reserva${params.bookings.length > 1 ? "s" : ""}:\n${lines}`;
  await send(params.to, body);
}

// ─── Tournament notifications ─────────────────────────────────────────────────

export async function sendTournamentRegistration(params: {
  to: string;
  tournamentName: string;
  clubName: string;
  eventDate?: Date;
}) {
  let msg =
    `🏆 *Inscripción confirmada - ${params.tournamentName}*\n\n` +
    `Club: ${params.clubName}`;
  if (params.eventDate)
    msg += `\nFecha: ${format(params.eventDate, "EEEE d 'de' MMMM", { locale: es })}`;
  msg += `\n\n¡Buena suerte! 🎾`;
  await send(params.to, msg);
}

export async function sendTournamentMatchReminder(params: {
  to: string;
  tournamentName: string;
  courtName: string;
  scheduledAt: Date;
  opponent: string;
}) {
  const timeStr = format(params.scheduledAt, "HH:mm");
  await send(
    params.to,
    `🎾 *Próximo partido - ${params.tournamentName}*\n\n` +
      `vs. ${params.opponent}\n` +
      `📍 ${params.courtName} a las ${timeStr}`
  );
}

export async function sendTournamentStandingUpdate(params: {
  to: string;
  tournamentName: string;
  position: number;
  points: number;
}) {
  await send(
    params.to,
    `📊 *Tabla actualizada - ${params.tournamentName}*\n\n` +
      `Tu posición actual: *#${params.position}* con ${params.points} puntos`
  );
}
