import { useState } from "react";
import { View } from "react-native";
import { Screen, T, Muted, Card, Tag, Btn, Empty } from "../ui";
import CobrancaPix from "../components/CobrancaPix";
import { useApp } from "../context/AppContext";
import { brl } from "../lib/format";
import { c } from "../theme";

export default function Pagamentos() {
  const { sorted, cl, sv, patch } = useApp();
  const [charge, setCharge] = useState(null);
  const done = sorted.filter((a) => a.done);
  const sum = (l) => l.reduce((s, a) => s + sv(a.serviceId).price, 0);
  const pend = done.filter((a) => !a.paid), paid = done.filter((a) => a.paid);
  return (
    <Screen>
      <View style={{ flexDirection: "row", gap: 12 }}>
        <Card style={{ flex: 1 }}><Muted>A receber</Muted><T style={{ fontSize: 24, fontWeight: "800", color: c.warn }}>{brl(sum(pend))}</T></Card>
        <Card style={{ flex: 1 }}><Muted>Recebido</Muted><T style={{ fontSize: 24, fontWeight: "800" }}>{brl(sum(paid))}</T></Card>
      </View>
      {done.length === 0 ? <Empty text="Conclua um atendimento para registrar o pagamento." /> :
        [...pend, ...paid].map((a) => (
          <Card key={a.id} style={{ gap: 10 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <View style={{ flex: 1 }}>
                <T style={{ fontWeight: "700" }}>{cl(a.clientId).name}</T>
                <Muted>{sv(a.serviceId).name} · {new Date(a.date + "T12:00").toLocaleDateString("pt-BR")}</Muted>
              </View>
              <T style={{ fontWeight: "800" }}>{brl(sv(a.serviceId).price)}</T>
            </View>
            {a.paid ? <View style={{ alignSelf: "flex-start" }}><Tag text="Pago" /></View> : (
              <View style={{ flexDirection: "row", gap: 8 }}>
                <Btn title="Gerar Pix" icon="smartphone" onPress={() => setCharge(a)} style={{ flex: 1 }} />
                <Btn kind="primary" title="Marcar como pago" onPress={() => patch(a.id, { paid: true })} style={{ flex: 1 }} />
              </View>
            )}
          </Card>
        ))}
      {charge && <CobrancaPix appt={charge} client={cl(charge.clientId)} service={sv(charge.serviceId)}
        onClose={() => setCharge(null)} onPaid={() => { patch(charge.id, { paid: true }); setCharge(null); }} />}
    </Screen>
  );
}