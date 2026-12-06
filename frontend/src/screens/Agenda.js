import { useState } from "react";
import { ScrollView, View, Pressable } from "react-native";
import { Screen, T, Muted, Card, Btn, Empty } from "../ui";
import { useApp } from "../context/AppContext";
import { iso, addDays, brl, dayName } from "../lib/format";
import { c } from "../theme";

export default function Agenda() {
  const { sorted, cl, sv, patch } = useApp();
  const [sel, setSel] = useState(iso(addDays(0)));
  const days = Array.from({ length: 14 }, (_, i) => iso(addDays(i - 1)));
  const list = sorted.filter((a) => a.date === sel);
  return (
    <Screen>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {days.map((d) => {
          const on = d === sel;
          return (
            <Pressable key={d} onPress={() => setSel(d)} style={{ width: 56, paddingVertical: 10, alignItems: "center", borderRadius: 12, borderWidth: 1,
              borderColor: on ? c.petrol : c.line, backgroundColor: on ? c.petrol : c.card }}>
              <Muted style={{ color: on ? "#bcd2d1" : c.mut, textTransform: "capitalize" }}>{dayName(d)}</Muted>
              <T style={{ fontWeight: "800", fontSize: 20, color: on ? "#fff" : c.ink }}>{d.slice(8)}</T>
              <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: sorted.some((a) => a.date === d) ? c.saffron : "transparent" }} />
            </Pressable>
          );
        })}
      </ScrollView>
      {list.length === 0 ? <Empty text="Nenhum atendimento neste dia. Toque em + para marcar." /> :
        list.map((a) => (
          <Card key={a.id} style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <T style={{ fontWeight: "800", fontSize: 17 }}>{a.time}</T>
            <View style={{ flex: 1 }}>
              <T style={{ fontWeight: "700" }}>{cl(a.clientId).name}</T>
              <Muted>{sv(a.serviceId).name} · {brl(sv(a.serviceId).price)}</Muted>
            </View>
            <Btn title={a.done ? "Reabrir" : "Concluir"} onPress={() => patch(a.id, { done: !a.done })} style={{ minHeight: 40 }} />
          </Card>
        ))}
    </Screen>
  );
}
