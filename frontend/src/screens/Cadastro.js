import { useState } from "react";
import { router } from "expo-router";
import { View } from "react-native";
import { Screen, T, Btn, Field, Chip } from "../ui";
import { AuthHeader, FormError } from "./Login";
import { useAuth } from "../context/AuthContext";
import { PROFESSIONS } from "../lib/professions";
import { c } from "../theme";

const validate = (f) => {
  const e = {};
  if (f.name.trim().length < 3) e.name = "Informe seu nome completo.";
  if (!f.profession) e.profession = "Escolha sua profissão.";
  if (f.phone.replace(/\D/g, "").length < 10) e.phone = "Informe o WhatsApp com DDD.";
  if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = "Informe um e-mail válido.";
  if (f.password.length < 8) e.password = "A senha precisa ter ao menos 8 caracteres.";
  if (f.confirm !== f.password) e.confirm = "As senhas não são iguais.";
  return e;
};

export default function Cadastro() {
  const { register } = useAuth();
  const [f, setF] = useState({ name: "", profession: "", phone: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (v) => setF({ ...f, [k]: v });
  const submit = async () => {
    const errs = validate(f);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true); setFormError("");
    try { await register(f); } catch (e) { setFormError(e.message); setBusy(false); }
  };
  return (
    <Screen>
      <AuthHeader title="Criar conta" sub="Leva menos de um minuto. Depois é só cadastrar seus clientes e serviços." />
      <FormError text={formError} />
      <Field label="Nome completo" autoComplete="name" value={f.name} onChangeText={set("name")} error={errors.name} />
      <View style={{ gap: 8 }}>
        <T style={{ fontWeight: "600", fontSize: 14 }}>Profissão</T>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {PROFESSIONS.map((p) => <Chip key={p.value} label={p.label} on={f.profession === p.value} onPress={() => set("profession")(p.value)} />)}
        </View>
        {errors.profession ? <T style={{ color: c.warn, fontSize: 13 }}>{errors.profession}</T> : null}
      </View>
      <Field label="WhatsApp (com DDD)" keyboardType="phone-pad" placeholder="81 99999-0000" value={f.phone} onChangeText={set("phone")} error={errors.phone} />
      <Field label="E-mail" keyboardType="email-address" autoCapitalize="none" autoComplete="email" value={f.email} onChangeText={set("email")} error={errors.email} />
      <Field label="Senha" secureTextEntry value={f.password} onChangeText={set("password")} error={errors.password} />
      <Field label="Repita a senha" secureTextEntry value={f.confirm} onChangeText={set("confirm")} error={errors.confirm} />
      <Btn kind="primary" title={busy ? "Criando conta..." : "Criar conta"} disabled={busy} onPress={submit} />
      <Btn title="Já tenho conta" onPress={() => router.back()} style={{ borderWidth: 0, backgroundColor: "transparent" }} />
    </Screen>
  );
}
