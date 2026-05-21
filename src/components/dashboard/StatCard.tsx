import { StyleSheet, Text, View } from "react-native";
import { useSettings } from "../../store/settings";

type Props = {
  label: string;
  value: string;
  tone?: "green" | "blue" | "amber" | "red";
};

export const StatCard = ({ label, value, tone = "green" }: Props) => {
  const { theme } = useSettings();
  const color = tone === "blue" ? theme.secondary : tone === "amber" ? theme.accent : tone === "red" ? theme.danger : theme.primary;
  return (
    <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <Text style={[styles.label, { color: theme.muted }]}>{label}</Text>
      <Text style={[styles.value, { color }]} numberOfLines={1}>{value}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: { borderRadius: 22, borderWidth: 1, flex: 1, gap: 8, minHeight: 92, padding: 14 },
  label: { fontSize: 12, fontWeight: "700" },
  value: { fontSize: 16, fontWeight: "900" },
});
