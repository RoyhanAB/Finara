import { Tabs } from "expo-router";
import { Redirect } from "expo-router";
import { ChartPie, Home, List, PiggyBank, Plus } from "lucide-react-native";
import { View } from "react-native";
import { useAuth } from "../../src/store/auth";
import { useSettings } from "../../src/store/settings";

export default function TabsLayout() {
  const { theme } = useSettings();
  const { user } = useAuth();
  if (!user) return <Redirect href="/login" />;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.muted,
        tabBarStyle: {
          backgroundColor: theme.surface,
          borderTopColor: theme.border,
          height: 76,
          paddingBottom: 12,
          paddingTop: 8,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "800" },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Home", tabBarIcon: ({ color }) => <Home color={color} size={22} /> }} />
      <Tabs.Screen name="transactions" options={{ title: "Transaksi", tabBarIcon: ({ color }) => <List color={color} size={22} /> }} />
      <Tabs.Screen
        name="add"
        options={{
          title: "Tambah",
          tabBarIcon: ({ focused }) => (
            <View style={{ alignItems: "center", backgroundColor: theme.primary, borderRadius: 24, height: 48, justifyContent: "center", marginBottom: focused ? 5 : 0, width: 48 }}>
              <Plus color="#fff" size={28} strokeWidth={3} />
            </View>
          ),
        }}
      />
      <Tabs.Screen name="savings" options={{ title: "Goals", tabBarIcon: ({ color }) => <PiggyBank color={color} size={22} /> }} />
      <Tabs.Screen name="reports" options={{ title: "Laporan", tabBarIcon: ({ color }) => <ChartPie color={color} size={22} /> }} />
    </Tabs>
  );
}
