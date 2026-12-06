import { useState } from "react";
import { View, ScrollView } from "react-native";
import { Sheet, T, Muted, Btn, Chip, Card } from "../ui";
import { useApp } from "../context/AppContext";
import { iso, addDays, brl, dayName, defaultSlot } from "../lib/format";

const pad = (n) => String(n).padStart(2, "0");
const TIMES = Array.from({ length: 25 }, (_, i) => { const m = 480 + i * 30; return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`; });
const DAYS = Array.from({ length: 14 }, (_, i) => iso(addDays(i)));
const Label = ({ children }) => <T style={{ fontWeight: "700", marginBottom: -4 }}>{children}</T>;

export default function NovoAgendamento({ onClose }) {
  const { clients, services, addAppt } = useApp();
  const [f, setF] = useState(() => ({ clientId: clients[0]?.id, serviceId: services[0]?.id, ...defaultSlot() }));
  const ok = clients.length && services.length;
  return (
    <Sheet title="Novo agendamento" onClose={onClose}>
      {!ok ? <Card><Muted>Cadastre ao menos um cliente e um serviço antes de agendar.</Muted></Card> : (
        <>
          <Label>Cliente</Label>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {clients.map((x) => <Chip key={x.id} label={x.name} on={f.clientId === x.id} onPress={() => setF({ ...f, clientId: x.id })} />)}
          </View>
          <Label>Serviço</Label>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {services.map((x) => <Chip key={x.id} label={`${x.name} · ${brl(x.price)}`} on={f.serviceId === x.id} onPress={() => setF({ ...f, serviceId: x.id })} />)}
          </View>
          <Label>Data</Label>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {DAYS.map((d) => <Chip key={d} label={`${dayName(d)} ${d.slice(8)}`} on={f.date === d} onPress={() => setF({ ...f, date: d })} />)}
          </ScrollView>
          <Label>Horário</Label>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {TIMES.map((t) => <Chip key={t} label={t} on={f.time === t} onPress={() => setF({ ...f, time: t })} />)}
          </View>
          <Btn kind="primary" title="Salvar agendamento" onPress={() => { addAppt(f); onClose(); }} />
        </>
      )}
    </Sheet>
  );
}
