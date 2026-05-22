import { StyleSheet, Text, View } from "react-native";
import { BudgetUsage } from "../../types/finance";
import { formatCurrency } from "../../lib/utils/format";
import { budgetTone } from "../../lib/utils/compactCurrency";
import { useSettings } from "../../store/settings";
import { AnimatedProgressBar } from "../shared/AnimatedProgressBar";
import { FinaMascot } from "../shared/FinaMascot";
import { fonts } from "../../lib/constants/fonts";

type Props = {
  usage: BudgetUsage;
};

export const BudgetProgressCard = ({ usage }: Props) => {
  const { theme } = useSettings();
  const tone = budgetTone(usage.percentage);
  const color = tone.color;
  return (
    <View style={[styles.card, { backgroundColor: usage.percentage >= 80 ? tone.background : theme.surface, borderColor: usage.percentage >= 80 ? `${color}55` : theme.border }]}>
      <View style={styles.row}>
        <View style={styles.titleRow}>
          <View style={[styles.dot, { backgroundColor: color }]} />
          <Text style={[styles.title, { color: theme.text }]}>{usage.category?.name ?? "Kategori"}</Text>
        </View>
        <Text style={[styles.percent, { color }]}>{usage.percentage}%</Text>
      </View>
      <AnimatedProgressBar percentage={usage.percentage} color={color} trackColor={theme.mode === "dark" ? "#254432" : "rgba(26,40,32,0.08)"} />
      <Text style={[styles.meta, { color: theme.muted }]}>
        {formatCurrency(usage.used)} / {formatCurrency(usage.budget.amount)} · Sisa {formatCurrency(usage.remaining)}
      </Text>
      {usage.percentage >= 80 ? (
        <View style={[styles.warning, { borderTopColor: `${color}33` }]}>
          <FinaMascot expression={usage.percentage >= 100 ? "panic" : "worried"} size={40} />
          <Text style={[styles.warningText, { color }]}>{usage.percentage >= 100 ? "Waduh, budget ini sudah lewat batas." : "Budget ini mulai menipis. Tahan dulu yuk."}</Text>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: { borderRadius: 20, borderWidth: 1, gap: 11, padding: 14 },
  row: { alignItems: "center", flexDirection: "row", justifyContent: "space-between" },
  titleRow: { alignItems: "center", flexDirection: "row", gap: 8 },
  dot: { borderRadius: 99, height: 8, width: 8 },
  title: { fontFamily: fonts.black, fontSize: 15 },
  percent: { fontFamily: fonts.black, fontSize: 14 },
  meta: { fontFamily: fonts.bold, fontSize: 12 },
  warning: { alignItems: "center", borderTopWidth: 1, flexDirection: "row", gap: 9, paddingTop: 10 },
  warningText: { flex: 1, fontFamily: fonts.extrabold, fontSize: 12, lineHeight: 17 },
});
