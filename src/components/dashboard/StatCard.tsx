import { StyleSheet, Text, View } from "react-native";
import { useSettings } from "../../store/settings";
import { AnimatedCard } from "../shared/AnimatedCard";
import { fonts } from "../../lib/constants/fonts";

type Props = {
  label: string;
  value: string;
  tone?: "green" | "blue" | "amber" | "red";
};

export const StatCard = ({ label, value, tone = "green" }: Props) => {
  const { theme } = useSettings();
  const color = tone === "blue" ? "#6B9EF5" : tone === "amber" ? theme.accent : tone === "red" ? theme.danger : theme.success;
  return (
    <AnimatedCard style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <Text style={[styles.label, { color: theme.muted }]}>{label}</Text>
      <Text style={[styles.value, { color }]} numberOfLines={1}>{value}</Text>
    </AnimatedCard>
  );
};

const styles = StyleSheet.create({
  card: { borderRadius: 18, borderWidth: 1, flex: 1, gap: 7, minHeight: 82, padding: 13, shadowColor: "#163527", shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.06, shadowRadius: 16 },
  label: { fontFamily: fonts.black, fontSize: 10, letterSpacing: 0.8, textTransform: "uppercase" },
  value: { fontFamily: fonts.black, fontSize: 15 },
});
