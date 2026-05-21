import { StyleSheet, Text, View } from "react-native";
import { BudgetUsage } from "../../types/finance";
import { formatCurrency } from "../../lib/utils/format";
import { useSettings } from "../../store/settings";

type Props = {
  usage: BudgetUsage;
};

export const BudgetProgressCard = ({ usage }: Props) => {
  const { theme } = useSettings();
  const color = usage.percentage > 100 ? theme.danger : usage.percentage >= 80 ? theme.accent : theme.primary;
  return (
    <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <View style={styles.row}>
        <Text style={[styles.title, { color: theme.text }]}>{usage.category?.name ?? "Kategori"}</Text>
        <Text style={[styles.percent, { color }]}>{usage.percentage}%</Text>
      </View>
      <View style={[styles.track, { backgroundColor: theme.surfaceMuted }]}>
        <View style={[styles.fill, { backgroundColor: color, width: `${Math.min(100, usage.percentage)}%` }]} />
      </View>
      <Text style={[styles.meta, { color: theme.muted }]}>
        {formatCurrency(usage.used)} / {formatCurrency(usage.budget.amount)} · Sisa {formatCurrency(usage.remaining)}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: { borderRadius: 22, borderWidth: 1, gap: 12, padding: 15 },
  row: { alignItems: "center", flexDirection: "row", justifyContent: "space-between" },
  title: { fontSize: 15, fontWeight: "900" },
  percent: { fontSize: 14, fontWeight: "900" },
  track: { borderRadius: 999, height: 10, overflow: "hidden" },
  fill: { borderRadius: 999, height: "100%" },
  meta: { fontSize: 12, fontWeight: "700" },
});
