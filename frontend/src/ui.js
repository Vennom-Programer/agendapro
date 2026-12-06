import { ScrollView, View, Text, Pressable, TextInput, Modal, KeyboardAvoidingView, Platform } from "react-native";
import { Feather } from "@expo/vector-icons";
import { c } from "./theme";

export const Screen = ({ children }) => (
  <ScrollView style={{ flex: 1, backgroundColor: c.paper }} keyboardShouldPersistTaps="handled"
    contentContainerStyle={{ padding: 16, paddingBottom: 120, gap: 12 }}>{children}</ScrollView>
);
export const T = ({ style, ...p }) => <Text style={[{ color: c.ink, fontSize: 15 }, style]} {...p} />;
export const Muted = ({ style, ...p }) => <Text style={[{ color: c.mut, fontSize: 13 }, style]} {...p} />;
export const Card = ({ style, ...p }) => (
  <View style={[{ backgroundColor: c.card, borderWidth: 1, borderColor: c.line, borderRadius: 14, padding: 14 }, style]} {...p} />
);
export const Tag = ({ text }) => (
  <View style={{ backgroundColor: "#e4f1ea", borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4 }}>
    <Text style={{ color: c.ok, fontWeight: "700", fontSize: 12 }}>{text}</Text>
  </View>
);
export const Empty = ({ text }) => (
  <Card style={{ borderStyle: "dashed", alignItems: "center", padding: 28 }}><Muted style={{ textAlign: "center", fontSize: 14 }}>{text}</Muted></Card>
);
export const Bubble = ({ text }) => (
  <View style={{ backgroundColor: c.bubble, borderRadius: 14, borderBottomLeftRadius: 4, padding: 12, alignSelf: "flex-start", maxWidth: "92%" }}>
    <T style={{ lineHeight: 21 }}>{text}</T>
  </View>
);

export function Btn({ title, onPress, kind = "default", icon, disabled, style }) {
  const p = kind === "primary";
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button"
      style={({ pressed }) => [{ minHeight: 48, paddingHorizontal: 16, borderRadius: 12, flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center",
        backgroundColor: p ? c.petrol : c.card, borderWidth: 1, borderColor: p ? c.petrol : c.line, opacity: disabled ? 0.5 : pressed ? 0.8 : 1 }, style]}>
      {icon ? <Feather name={icon} size={18} color={p ? "#fff" : c.ink} /> : null}
      <Text style={{ color: p ? "#fff" : c.ink, fontWeight: "700", fontSize: 15 }}>{title}</Text>
    </Pressable>
  );
}

export function Field({ label, error, hint, ...p }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ color: c.ink, fontWeight: "600", fontSize: 14 }}>{label}</Text>
      <TextInput placeholderTextColor="#9aabae" {...p}
        style={{ backgroundColor: "#fff", borderWidth: 1, borderColor: error ? c.warn : c.line, borderRadius: 12, paddingHorizontal: 14, minHeight: 48, fontSize: 16, color: c.ink }} />
      {hint && !error ? <Muted>{hint}</Muted> : null}
      {error ? <Text style={{ color: c.warn, fontSize: 13 }}>{error}</Text> : null}
    </View>
  );
}

export const Chip = ({ label, on, onPress }) => (
  <Pressable onPress={onPress} accessibilityState={{ selected: !!on }}
    style={{ paddingHorizontal: 14, minHeight: 40, justifyContent: "center", borderRadius: 99, borderWidth: 1,
      borderColor: on ? c.petrol : c.line, backgroundColor: on ? c.petrol : c.card }}>
    <Text style={{ color: on ? "#fff" : c.ink, fontWeight: "600" }}>{label}</Text>
  </Pressable>
);

export function Sheet({ title, onClose, children }) {
  return (
    <Modal transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(16,52,60,.5)" }}>
        <Pressable style={{ flex: 1 }} onPress={onClose} accessibilityLabel="Fechar" />
        <View style={{ backgroundColor: c.card, borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 20, maxHeight: "88%" }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <Text style={{ color: c.ink, fontSize: 22, fontWeight: "800" }}>{title}</Text>
            <Pressable onPress={onClose} hitSlop={12} accessibilityLabel="Fechar"><Feather name="x" size={24} color={c.ink} /></Pressable>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 14, paddingBottom: 24 }}>{children}</ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
