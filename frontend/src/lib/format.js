export const iso = (d) => d.toISOString().slice(0, 10);
export const addDays = (n) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d; };
export const brl = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export const dayName = (s) => new Date(s + "T12:00").toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "");
export const dayLong = (s) => {
  const date = typeof s === "string" ? s.slice(0, 10) : "";

  if (!date) return "data não informada";
  if (date === iso(addDays(0))) return "hoje";
  if (date === iso(addDays(1))) return "amanhã";

  return new Date(date + "T12:00").toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
};

// Handle both old format (mins) and new API format (duration_minutes)
export const getDuration = (service) => service.duration_minutes ?? service.mins ?? 30;
export const fmtMins = (m) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, "0") : ""}` : `${m} min`);

// Horário padrão: próxima meia hora cheia, dentro do expediente (08h–20h).
export const defaultSlot = () => {
  const n = new Date();
  const m = Math.ceil((n.getHours() * 60 + n.getMinutes() + 1) / 30) * 30;
  if (m < 8 * 60) return { date: iso(addDays(0)), time: "08:00" };
  if (m > 20 * 60) return { date: iso(addDays(1)), time: "08:00" };
  return { date: iso(addDays(0)), time: `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}` };
};