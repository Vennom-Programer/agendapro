import { Linking } from "react-native";
import { Screen, Muted, Card, Tag, Btn, Bubble, Empty } from "../ui";
import { useApp } from "../context/AppContext";
import { iso, addDays } from "../lib/format";

export default function Lembretes() {
  const { sorted, cl, patch, message } = useApp();
  const list = sorted.filter((a) => !a.done && a.date <= iso(addDays(2)));
  const send = (a) => {
    Linking.openURL(`https://wa.me/55${cl(a.clientId).phone}?text=${encodeURIComponent(message(a))}`);
    patch(a.id, { sent: true });
  };
  return (
    <Screen>
      {list.length === 0 ? <Empty text="Nenhum atendimento nos próximos dois dias." /> :
        list.map((a) => (
          <Card key={a.id} style={{ gap: 10 }}>
            <Muted>Para {cl(a.clientId).name}</Muted>
            <Bubble text={message(a)} />
            {a.sent ? <Tag text="Enviado" /> : <Btn kind="primary" icon="send" title="Enviar pelo WhatsApp" onPress={() => send(a)} />}
          </Card>
        ))}
    </Screen>
  );
}
