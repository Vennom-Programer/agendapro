import { useState } from "react";
import { Pressable, View } from "react-native";
import { Redirect, Tabs } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../../context/AuthContext";
import { AppProvider } from "../../context/AppContext";
import NovoAgendamento from "../../components/NovoAgendamento";
import { c } from "../../theme";

const TABS: [string, string, any][] = [
  ["hoje", "Hoje", "home"], ["agenda", "Agenda", "calendar"], ["clientes", "Clientes", "users"],
  ["servicos", "Serviços", "tag"], ["pagamentos", "Pagamentos", "dollar-sign"], ["lembretes", "Lembretes", "bell"],
];

function Shell() {
  const [modal, setModal] = useState(false);
  const { logout } = useAuth();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1 }}>
      <Tabs
        screenOptions={{
          headerStyle: { backgroundColor: c.petrol },
          headerTintColor: "#fff",
          headerTitleStyle: { fontWeight: "800" },
          headerRight: () => (
            <Pressable onPress={logout} hitSlop={12} accessibilityLabel="Sair da conta" style={{ marginRight: 16 }}>
              <Feather name="log-out" size={20} color="#fff" />
            </Pressable>
          ),
          tabBarActiveTintColor: c.petrol,
          tabBarInactiveTintColor: c.mut,
          tabBarLabelStyle: { fontSize: 10, fontWeight: "600" },
        }}
      >
        {TABS.map(([name, title, icon]) => (
          <Tabs.Screen key={name} name={name}
            options={{ title, tabBarIcon: ({ color, size }) => <Feather name={icon} size={size - 2} color={color} /> }} />
        ))}
      </Tabs>
      <Pressable onPress={() => setModal(true)} accessibilityLabel="Novo agendamento"
        style={{ position: "absolute", right: 18, bottom: 70 + insets.bottom, width: 56, height: 56, borderRadius: 28, backgroundColor: c.saffron,
          alignItems: "center", justifyContent: "center", elevation: 6 }}>
        <Feather name="plus" size={28} color={c.ink} />
      </Pressable>
      {modal && <NovoAgendamento onClose={() => setModal(false)} />}
    </View>
  );
}

export default function AppLayout() {
  const { user, ready } = useAuth();
  if (!ready) return null;
  if (!user) return <Redirect href="/login" />;
  return (
    <AppProvider key={user.id}>
      <Shell />
    </AppProvider>
  );
}
