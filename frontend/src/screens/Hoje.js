import { View } from "react-native";
import { Screen, T, Muted, Card, Tag, Btn, Bubble } from "../ui";
import { useApp } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
import { iso, addDays, brl, fmtMins, getDuration } from "../lib/format";
import { c } from "../theme";

export default function Hoje() {
  const { sorted, cl, sv, patch, message } = useApp();
  const { user } = useAuth();
  const list = sorted.filter((a) => a.date === iso(addDays(0)));
  const receber = sorted.filter((a) => a.done && !a.paid).reduce((s, a) => s + sv(a.serviceId).price, 0);
  const next = list.find((a) => !a.done);
  return (
    <Screen>
      <T style={{ fontSize: 18, lineHeight: 26 }}>
        Olá, {user.name.split(" ")[0]}. {list.length ? `Você tem ${list.length} atendimento${list.length > 1 ? "s" : ""} hoje.` : "Dia livre."}{" "}
        Falta receber <T style={{ fontWeight: "800", fontSize: 18 }}>{brl(receber)}</T>.
      </T>
      {list.map((a) => (
        <View key={a.id} style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <T style={{ fontWeight: "800", fontSize: 17, width: 52 }}>{a.time}</T>
          <Card style={{ flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderLeftWidth: 5, borderLeftColor: a.done ? c.ok : c.saffron }}>
            <View style={{ flex: 1 }}>
              <T style={{ fontWeight: "700" }}>{cl(a.clientId).name}</T>
              <Muted>{sv(a.serviceId).name} · {fmtMins(getDuration(sv(a.serviceId)))}</Muted>
            </View>
            {a.done ? <Tag text="Concluído" /> : <Btn title="Concluir" icon="check" onPress={() => patch(a.id, { done: true })} style={{ minHeight: 40 }} />}
          </Card>
        </View>
      ))}
      {next && (<><T style={{ fontSize: 18, fontWeight: "800", marginTop: 8 }}>Próximo lembrete</T><Bubble text={message(next)} /></>)}
    </Screen>
  );
}