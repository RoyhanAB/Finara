import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, View } from "react-native";
import {
  SpaceGrotesk_400Regular,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_600SemiBold,
  SpaceGrotesk_700Bold,
  useFonts,
} from "@expo-google-fonts/space-grotesk";
import { DMSerifDisplay_400Regular } from "@expo-google-fonts/dm-serif-display";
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
      <Stack screenOptions={{ headerShown: false, animation: "slide_from_right", contentStyle: { backgroundColor: theme.background } }} />
    </>
  );
};

export default function Layout() {
  const [fontsLoaded] = useFonts({
    SpaceGrotesk_400Regular,
    SpaceGrotesk_500Medium,
    SpaceGrotesk_600SemiBold,
    SpaceGrotesk_700Bold,
    DMSerifDisplay_400Regular,
  });
  if (!fontsLoaded) {
    return <View style={{ flex: 1, backgroundColor: "#F3EDE0" }} />;
  }
  return (
    <AuthProvider>
      <SettingsProvider>
        <RootStack />
      </SettingsProvider>
    </AuthProvider>
  );
}
