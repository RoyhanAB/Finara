import { Tabs } from "expo-router";
import { Redirect } from "expo-router";
import { useAuth } from "../../src/store/auth";
import { FinaraTabBar } from "../../src/components/navigation/FinaraTabBar";

export default function TabsLayout() {
  const { user } = useAuth();
  if (!user) return <Redirect href="/login" />;
  return (
    <Tabs
      tabBar={(props) => <FinaraTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Home" }} />
      <Tabs.Screen name="transactions" options={{ title: "Transaksi" }} />
      <Tabs.Screen name="add" options={{ title: "Tambah" }} />
      <Tabs.Screen name="savings" options={{ title: "Goals" }} />
      <Tabs.Screen name="reports" options={{ title: "Laporan" }} />
    </Tabs>
  );
}
