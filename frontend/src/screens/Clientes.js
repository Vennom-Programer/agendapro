import { useState } from "react";
import { View, Pressable, Alert } from "react-native";
import { Screen, T, Muted, Card, Btn, Field, Sheet } from "../ui";
import { useApp } from "../context/AppContext";
import { brl } from "../lib/format";
import { c } from "../theme";

export default function Clientes() {
  const { clients, sorted, sv, addClient, updateClient, deleteClient } = useApp();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(null);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(null);
  const [f, setF] = useState({ name: "", phone: "" });
  const [busy, setBusy] = useState(false);
  const shown = clients.filter((x) => x.name.toLowerCase().includes(q.toLowerCase()));

  const handleAdd = async () => {
    if (!f.name.trim()) return;
    setBusy(true);
    try {
      await addClient({ name: f.name.trim(), phone: f.phone.replace(/\D/g, "") });
      setF({ name: "", phone: "" });
      setAdding(false);
    } catch (e) {
      Alert.alert("Erro", e.message || "Erro ao criar cliente");
    } finally {
      setBusy(false);
    }
  };

  const handleUpdate = async () => {
    if (!editing || !f.name.trim()) return;
    setBusy(true);
    try {
      await updateClient(editing, { name: f.name.trim(), phone: f.phone.replace(/\D/g, "") });
      setF({ name: "", phone: "" });
      setEditing(null);
    } catch (e) {
      Alert.alert("Erro", e.message || "Erro ao atualizar cliente");
    } finally {
      setBusy(false);
    }
  };

  const startEdit = (client) => {
    setF({ name: client.name, phone: client.phone || "" });
    setEditing(client.id);
  };

  const handleDelete = (id) => {
    Alert.alert(
      "Excluir cliente",
      "Tem certeza? Isso não pode ser desfeito.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteClient(id);
              if (open === id) setOpen(null);
            } catch (e) {
              Alert.alert("Erro", e.message || "Erro ao excluir cliente");
            }
          },
        },
      ]
    );
  };

  const who = clients.find((x) => x.id === open);
  const isEditing = editing !== null;

  return (
    <Screen>
      <Field label="Buscar cliente" placeholder="Digite o nome" value={q} onChangeText={setQ} />
      {isEditing ? (
        <Card style={{ gap: 12 }}>
          <T style={{ fontSize: 18, fontWeight: "800" }}>Editar cliente</T>
          <Field label="Nome" value={f.name} onChangeText={(v) => setF({ ...f, name: v })} />
          <Field label="WhatsApp com DDD" keyboardType="phone-pad" value={f.phone} onChangeText={(v) => setF({ ...f, phone: v })} />
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Btn kind="primary" title={busy ? "Salvando..." : "Salvar"} onPress={handleUpdate} disabled={busy} style={{ flex: 1 }} />
            <Btn title="Cancelar" onPress={() => { setF({ name: "", phone: "" }); setEditing(null); }} style={{ flex: 1 }} />
          </View>
        </Card>
      ) : adding ? (
        <Card style={{ gap: 12 }}>
          <T style={{ fontSize: 18, fontWeight: "800" }}>Novo cliente</T>
          <Field label="Nome" value={f.name} onChangeText={(v) => setF({ ...f, name: v })} />
          <Field label="WhatsApp com DDD" keyboardType="phone-pad" value={f.phone} onChangeText={(v) => setF({ ...f, phone: v })} />
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Btn kind="primary" title={busy ? "Salvando..." : "Salvar cliente"} onPress={handleAdd} disabled={busy} style={{ flex: 1 }} />
            <Btn title="Cancelar" onPress={() => { setF({ name: "", phone: "" }); setAdding(false); }} style={{ flex: 1 }} />
          </View>
        </Card>
      ) : (
        <Btn title="Novo cliente" icon="user-plus" onPress={() => setAdding(true)} />
      )}
      {shown.map((x) => (
        <Pressable key={x.id} onPress={() => setOpen(x.id)} onLongPress={() => startEdit(x)}>
          <Card style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: c.saffron, alignItems: "center", justifyContent: "center" }}>
              <T style={{ fontWeight: "800" }}>{x.name[0]}</T>
            </View>
            <View style={{ flex: 1 }}>
              <T style={{ fontWeight: "700" }}>{x.name}</T>
              <Muted>{x.phone || "Sem telefone"}</Muted>
            </View>
            <Muted>{sorted.filter((a) => a.clientId === x.id && a.done).length} visitas</Muted>
          </Card>
        </Pressable>
      ))}
      {who && (
        <Sheet title={`Histórico de ${who.name.split(" ")[0]}`} onClose={() => setOpen(null)}>
          {sorted.filter((a) => a.clientId === who.id).reverse().map((a) => (
            <View key={a.id} style={{ borderTopWidth: 1, borderTopColor: c.line, paddingTop: 10 }}>
              <T style={{ fontWeight: "700" }}>{sv(a.serviceId).name}</T>
              <Muted>{new Date(a.date + "T12:00").toLocaleDateString("pt-BR")} às {a.time} · {brl(sv(a.serviceId).price)} · {a.done ? (a.paid ? "pago" : "a receber") : "agendado"}</Muted>
            </View>
          ))}
          <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
            <Btn title="Editar" icon="edit" onPress={() => startEdit(who)} style={{ flex: 1 }} />
            <Btn title="Excluir" icon="trash" onPress={() => handleDelete(who.id)} style={{ flex: 1, borderColor: c.warn }} />
          </View>
        </Sheet>
      )}
    </Screen>
  );
}