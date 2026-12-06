import { useState } from "react";
import { router } from "expo-router";
import { View, Text } from "react-native";
import { Screen, T, Muted, Btn, Field } from "../ui";
import { useAuth } from "../context/AuthContext";
import { c } from "../theme";

export const AuthHeader = ({ title, sub }) => (
  <View style={{ gap: 6, marginBottom: 8 }}>
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
      <View style={{ width: 14, height: 14, borderRadius: 4, backgroundColor: c.saffron, transform: [{ rotate: "12deg" }] }} />
      <Text style={{ color: c.petrol, fontSize: 20, fontWeight: "800" }}>AgendaPro</Text>
    </View>
    <T style={{ fontSize: 28, fontWeight: "800", marginTop: 12 }}>{title}</T>
    <Muted style={{ fontSize: 15 }}>{sub}</Muted>
  </View>
);
export const FormError = ({ text }) => text ? (
  <View style={{ backgroundColor: "#fbe9e5", padding: 12, borderRadius: 10 }}><T style={{ color: c.warn, fontSize: 14 }}>{text}</T></View>
) : null;

export default function Login() {
  const { login, loginDemo } = useAuth();
  const [f, setF] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true); setError("");
    try { await login(f.email, f.password); } catch (e) { setError(e.message); setBusy(false); }
  };
  return (
    <Screen>
      <AuthHeader title="Entrar" sub="Acesse sua agenda, clientes e pagamentos." />
      <FormError text={error} />
      <Field label="E-mail" keyboardType="email-address" autoCapitalize="none" autoComplete="email" value={f.email} onChangeText={(v) => setF({ ...f, email: v })} />
      <Field label="Senha" secureTextEntry autoComplete="password" value={f.password} onChangeText={(v) => setF({ ...f, password: v })} />
      <Btn kind="primary" title={busy ? "Entrando..." : "Entrar"} disabled={busy} onPress={submit} />
      <Btn title="Ver com dados de exemplo" onPress={loginDemo} />
      <Btn title="Criar conta" onPress={() => router.push("/cadastro")} style={{ borderWidth: 0, backgroundColor: "transparent" }} />
    </Screen>
  );
}
