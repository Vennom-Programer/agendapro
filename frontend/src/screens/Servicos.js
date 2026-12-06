import { useState } from "react";
import { View, TextInput, Alert } from "react-native";
import { Screen, T, Muted, Card, Btn, Field } from "../ui";
import { useApp } from "../context/AppContext";
import { fmtMins } from "../lib/format";
import { c } from "../theme";

export default function Servicos() {
  const { services, addService, updateService, deleteService } = useApp();
  const [f, setF] = useState({ name: "", price: "", mins: "30" });
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);

  const handleAdd = async () => {
    if (!f.name.trim() || !f.price) return;
    setBusy(true);
    try {
      await addService({
        name: f.name.trim(),
        price: Number(f.price.replace(",", ".")),
        duration_minutes: Number(f.mins) || 30,
      });
      setF({ name: "", price: "", mins: "30" });
    } catch (e) {
      Alert.alert("Erro", e.message || "Erro ao criar serviço");
    } finally {
      setBusy(false);
    }
  };

  const handleUpdate = async () => {
    if (!editing || !f.name.trim() || !f.price) return;
    setBusy(true);
    try {
      await updateService(editing, {
        name: f.name.trim(),
        price: Number(f.price.replace(",", ".")),
        duration_minutes: Number(f.mins) || 30,
      });
      setF({ name: "", price: "", mins: "30" });
      setEditing(null);
    } catch (e) {
      Alert.alert("Erro", e.message || "Erro ao atualizar serviço");
    } finally {
      setBusy(false);
    }
  };

  const handlePriceChange = async (id, value) => {
    const price = Number(value.replace(",", ".")) || 0;
    try {
      await updateService(id, { price });
    } catch (e) {
      console.error('Error updating price:', e);
    }
  };

  const startEdit = (service) => {
    setF({ name: service.name, price: String(service.price), mins: String(service.duration_minutes) });
    setEditing(service.id);
  };

  const handleDelete = (id) => {
    Alert.alert(
      "Excluir serviço",
      "Tem certeza? Isso não pode ser desfeito.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteService(id);
            } catch (e) {
              Alert.alert("Erro", e.message || "Erro ao excluir serviço");
            }
          },
        },
      ]
    );
  };

  const isEditing = editing !== null;

  return (
    <Screen>
      {isEditing ? (
        <Card style={{ gap: 12 }}>
          <T style={{ fontSize: 18, fontWeight: "800" }}>Editar serviço</T>
          <Field label="Nome do serviço" placeholder="Ex.: Corte + barba" value={f.name} onChangeText={(v) => setF({ ...f, name: v })} />
          <Field label="Preço (R$)" placeholder="Ex.: 60" keyboardType="decimal-pad" value={f.price} onChangeText={(v) => setF({ ...f, price: v })} />
          <Field label="Tempo de duração (em minutos)" placeholder="Ex.: 30" keyboardType="number-pad" value={f.mins}
            hint="Define quanto tempo o atendimento ocupa na agenda." onChangeText={(v) => setF({ ...f, mins: v.replace(/\D/g, "") })} />
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Btn kind="primary" title={busy ? "Salvando..." : "Salvar"} onPress={handleUpdate} disabled={busy} style={{ flex: 1 }} />
            <Btn title="Cancelar" onPress={() => { setF({ name: "", price: "", mins: "30" }); setEditing(null); }} style={{ flex: 1 }} />
          </View>
        </Card>
      ) : (
        <Card style={{ gap: 12 }}>
          <T style={{ fontSize: 18, fontWeight: "800" }}>Novo serviço</T>
          <Field label="Nome do serviço" placeholder="Ex.: Corte + barba" value={f.name} onChangeText={(v) => setF({ ...f, name: v })} />
          <Field label="Preço (R$)" placeholder="Ex.: 60" keyboardType="decimal-pad" value={f.price} onChangeText={(v) => setF({ ...f, price: v })} />
          <Field label="Tempo de duração (em minutos)" placeholder="Ex.: 30" keyboardType="number-pad" value={f.mins}
            hint="Define quanto tempo o atendimento ocupa na agenda." onChangeText={(v) => setF({ ...f, mins: v.replace(/\D/g, "") })} />
          <Btn kind="primary" title={busy ? "Salvando..." : "Salvar serviço"} onPress={handleAdd} disabled={busy} />
        </Card>
      )}
      {services.map((s) => (
        <Card key={s.id} style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <View style={{ flex: 1 }}>
            <T style={{ fontWeight: "700" }}>{s.name}</T>
            <Muted>Duração: {fmtMins(s.duration_minutes)}</Muted>
          </View>
          <T style={{ fontWeight: "700" }}>R$</T>
          <TextInput
            keyboardType="decimal-pad"
            defaultValue={String(s.price)}
            onChangeText={(v) => handlePriceChange(s.id, v)}
            accessibilityLabel={`Preço de ${s.name}`}
            style={{ width: 80, minHeight: 44, borderWidth: 1, borderColor: c.line, borderRadius: 10, paddingHorizontal: 10, fontSize: 16, color: c.ink }}
          />
          <View style={{ flexDirection: "row", gap: 8, marginLeft: 8 }}>
            <Btn title="Editar" icon="edit" onPress={() => startEdit(s)} style={{ minWidth: 80, paddingHorizontal: 12 }} />
            <Btn title="Excluir" icon="trash" onPress={() => handleDelete(s.id)} style={{ minWidth: 80, paddingHorizontal: 12, borderColor: c.warn }} />
          </View>
        </Card>
      ))}
    </Screen>
  );
}