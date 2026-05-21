import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";
import { useSettings } from "../../store/settings";

type Props = {
  title: string;
  onPress: () => void;
  loading?: boolean;
  variant?: "primary" | "secondary" | "ghost" | "danger";
};

export const Button = ({ title, onPress, loading = false, variant = "primary" }: Props) => {
  const { theme } = useSettings();
  const background =
    variant === "primary" ? theme.primary : variant === "secondary" ? theme.secondary : variant === "danger" ? theme.danger : "transparent";
  return (
    <Pressable
      disabled={loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: background, opacity: pressed || loading ? 0.75 : 1, borderColor: theme.border },
        variant === "ghost" && styles.ghost,
      ]}
    >
      {loading ? <ActivityIndicator color="#fff" /> : <Text style={[styles.text, { color: variant === "ghost" ? theme.text : "#fff" }]}>{title}</Text>}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: { alignItems: "center", borderRadius: 18, minHeight: 52, justifyContent: "center", paddingHorizontal: 18 },
  ghost: { borderWidth: 1 },
  text: { fontSize: 15, fontWeight: "800" },
});
