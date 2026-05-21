import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, View } from "react-native";
import { AuthProvider, useAuth } from "../src/store/auth";
import { SettingsProvider, useSettings } from "../src/store/settings";

const RootStack = () => {
  const { loading } = useAuth();
  const { theme, darkMode } = useSettings();
  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: theme.background }}>
        <ActivityIndicator color={theme.primary} />
      </View>
    );
  }
  return (
    <>
      <StatusBar style={darkMode ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.background } }} />
    </>
  );
};

export default function Layout() {
  return (
    <AuthProvider>
      <SettingsProvider>
        <RootStack />
      </SettingsProvider>
    </AuthProvider>
  );
}
