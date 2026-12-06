import { useMemo, useState } from "react";
import { Linking, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import { Sheet, T, Muted, Btn, Card } from "../ui";
import { pixPayload } from "../lib/pix";
import { brl } from "../lib/format";

export default function CobrancaPix({ appt, client, service, onClose, onPaid }) {
  const [copied, setCopied] = useState(false);
  const code = useMemo(() => pixPayload(service.price, `AP${appt.id}`), [appt.id, service.price]);
  const copy = async () => { await Clipboard.setStringAsync(code); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  const wa = () => {
    const text = `Olá, ${client.name.split(" ")[0]}! Segue a cobrança de ${brl(service.price)} (${service.name}). Pix copia e cola:\n${code}`;
    Linking.openURL(`https://wa.me/55${client.phone}?text=${encodeURIComponent(text)}`);
  };
  return (
    <Sheet title="Cobrança Pix" onClose={onClose}>
      <View><T style={{ fontWeight: "700" }}>{client.name}</T><Muted>{service.name} · {brl(service.price)}</Muted></View>
      <Card><Muted>Pix copia e cola</Muted><T selectable style={{ fontSize: 12, marginTop: 6 }}>{code}</T></Card>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Btn icon="copy" title={copied ? "Copiado" : "Copiar código"} onPress={copy} style={{ flex: 1 }} />
        <Btn icon="send" title="WhatsApp" onPress={wa} style={{ flex: 1 }} />
      </View>
      <Btn kind="primary" title="Marcar como pago" onPress={onPaid} />
    </Sheet>
  );
}
