import { iso, addDays } from "../lib/format";

/* ---------- dados de exemplo (troque pela sua API) ---------- */
export const CLIENTS = [
  { id: 1, name: "Carlos Eduardo", phone: "81988880001" },
  { id: 2, name: "Juliana Prado", phone: "81988880002" },
  { id: 3, name: "Marcos Vinícius", phone: "81988880003" },
  { id: 4, name: "Patrícia Nunes", phone: "81988880004" },
];
export const SERVICES = [
  { id: 1, name: "Corte + barba", price: 60, mins: 50 },
  { id: 2, name: "Corte simples", price: 35, mins: 30 },
  { id: 3, name: "Pigmentação", price: 90, mins: 60 },
];
export const APPTS = [
  { id: 1, clientId: 1, serviceId: 1, date: iso(addDays(0)), time: "09:00", done: true, paid: true, sent: true },
  { id: 2, clientId: 2, serviceId: 2, date: iso(addDays(0)), time: "11:30", done: true, paid: false, sent: true },
  { id: 3, clientId: 3, serviceId: 3, date: iso(addDays(0)), time: "14:00", done: false, paid: false, sent: false },
  { id: 4, clientId: 4, serviceId: 1, date: iso(addDays(1)), time: "10:00", done: false, paid: false, sent: false },
  { id: 5, clientId: 1, serviceId: 2, date: iso(addDays(1)), time: "14:00", done: false, paid: false, sent: false },
  { id: 6, clientId: 2, serviceId: 1, date: iso(addDays(-6)), time: "15:00", done: true, paid: true, sent: true },
  { id: 7, clientId: 3, serviceId: 2, date: iso(addDays(-3)), time: "16:00", done: true, paid: true, sent: true },
];
