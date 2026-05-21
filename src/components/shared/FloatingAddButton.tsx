import { Pressable, StyleSheet } from "react-native";
import { Plus } from "lucide-react-native";
import { router } from "expo-router";
import { useSettings } from "../../store/settings";

export const FloatingAddButton = () => {
  const { theme } = useSettings();
  return (
    <Pressable onPress={() => router.push("/(tabs)/add")} style={[styles.button, { backgroundColor: theme.primary }]}>
      <Plus color="#fff" size={30} strokeWidth={3} />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    borderRadius: 999,
    bottom: 26,
    elevation: 8,
    height: 62,
    justifyContent: "center",
    position: "absolute",
    right: 22,
    shadowColor: "#000",
    shadowOpacity: 0.22,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    width: 62,
  },
});
