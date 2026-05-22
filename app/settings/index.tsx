import { router } from "expo-router";
import { Alert, Pressable, StyleSheet, Switch, Text, View } from "react-native";
import { LogOut } from "lucide-react-native";
import { AppContainer } from "../../src/components/layout/AppContainer";
import { ScreenHeader } from "../../src/components/layout/ScreenHeader";
import { MascotBubble } from "../../src/components/shared/MascotBubble";
import { Button } from "../../src/components/ui/Button";
import { useAuth } from "../../src/store/auth";
import { useSettings } from "../../src/store/settings";

export default function SettingsScreen() {
  const { user, logout } = useAuth();
  const { theme, privacyMode, darkMode, togglePrivacy, toggleDarkMode } = useSettings();
  const doLogout = async () => {
    await logout();
    router.replace("/login");
  };
  return (
    <AppContainer>
      <ScreenHeader title="Pengaturan" subtitle="Profil, preferensi, dan keamanan" back />
      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={[styles.label, { color: theme.muted }]}>Profile</Text>
        <Text style={[styles.name, { color: theme.text }]}>{user?.fullName ?? "Finara User"}</Text>
        <Text style={[styles.email, { color: theme.muted }]}>{user?.email}</Text>
      </View>
      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={[styles.label, { color: theme.muted }]}>Preferences</Text>
        <Row title="Currency" value="IDR" />
        <Row title="Date format" value="dd MMM yyyy" />
        <ToggleRow title="Dark mode" value={darkMode} onChange={toggleDarkMode} />
      </View>
      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={[styles.label, { color: theme.muted }]}>Security</Text>
        <ToggleRow title="Privacy mode" value={privacyMode} onChange={togglePrivacy} />
        <Pressable onPress={doLogout} style={styles.logout}>
          <LogOut color={theme.danger} size={18} />
          <Text style={[styles.logoutText, { color: theme.danger }]}>Logout</Text>
        </Pressable>
      </View>
      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={[styles.label, { color: theme.muted }]}>Data</Text>
        <Button title="Export semua data" variant="ghost" onPress={() => Alert.alert("Segera hadir", "Export CSV/PDF disiapkan untuk roadmap berikutnya.")} />
        <Button title="Delete account" variant="danger" onPress={() => Alert.alert("Placeholder", "Penghapusan akun membutuhkan flow konfirmasi Supabase.")} />
      </View>
      <MascotBubble expression="sleepy" title="Standby" message="Semua aman. Aku standby di sini kalau kamu butuh privacy mode atau dark mode." />
    </AppContainer>
  );
}

const Row = ({ title, value }: { title: string; value: string }) => {
  const { theme } = useSettings();
  return <View style={styles.row}><Text style={[styles.rowTitle, { color: theme.text }]}>{title}</Text><Text style={[styles.rowValue, { color: theme.muted }]}>{value}</Text></View>;
};

const ToggleRow = ({ title, value, onChange }: { title: string; value: boolean; onChange: () => void }) => {
  const { theme } = useSettings();
  return <View style={styles.row}><Text style={[styles.rowTitle, { color: theme.text }]}>{title}</Text><Switch value={value} onValueChange={onChange} trackColor={{ true: theme.primary }} /></View>;
};

const styles = StyleSheet.create({
  card: { borderRadius: 24, borderWidth: 1, gap: 13, padding: 16 },
  label: { fontSize: 12, fontWeight: "900", textTransform: "uppercase" },
  name: { fontSize: 20, fontWeight: "900" },
  email: { fontSize: 13, fontWeight: "700" },
  row: { alignItems: "center", flexDirection: "row", justifyContent: "space-between" },
  rowTitle: { fontSize: 15, fontWeight: "800" },
  rowValue: { fontSize: 14, fontWeight: "700" },
  logout: { alignItems: "center", flexDirection: "row", gap: 8, paddingVertical: 6 },
  logoutText: { fontSize: 15, fontWeight: "900" },
});
