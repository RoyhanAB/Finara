import { StyleSheet, Text, View } from "react-native";
import { ShieldCheck } from "lucide-react-native";
import { HealthScore } from "../../types/finance";
import { useSettings } from "../../store/settings";

type Props = { health: HealthScore };

export const FinancialHealthScoreCard = ({ health }: Props) => {
  const { theme } = useSettings();
  const color = health.score >= 80 ? theme.success : health.score >= 60 ? theme.accent : theme.danger;
  return (
    <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <View style={[styles.circle, { borderColor: color }]}>
        <Text style={[styles.score, { color }]}>{health.score}</Text>
        <Text style={[styles.max, { color: theme.muted }]}>/100</Text>
      </View>
      <View style={styles.copy}>
        <View style={styles.row}>
          <ShieldCheck color={color} size={18} />
          <Text style={[styles.title, { color: theme.text }]}>Skor Keuanganmu</Text>
        </View>
        <Text style={[styles.label, { color }]}>{health.label}</Text>
        <Text style={[styles.desc, { color: theme.muted }]}>{health.description}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: { alignItems: "center", borderRadius: 26, borderWidth: 1, flexDirection: "row", gap: 16, padding: 16 },
  circle: { alignItems: "center", borderRadius: 36, borderWidth: 5, height: 72, justifyContent: "center", width: 72 },
  score: { fontSize: 22, fontWeight: "900" },
  max: { fontSize: 10, fontWeight: "800" },
  copy: { flex: 1, gap: 4 },
  row: { alignItems: "center", flexDirection: "row", gap: 7 },
  title: { fontSize: 15, fontWeight: "900" },
  label: { fontSize: 18, fontWeight: "900" },
  desc: { fontSize: 12, fontWeight: "600", lineHeight: 18 },
});
