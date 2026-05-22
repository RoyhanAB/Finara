import { Pressable, StyleSheet, Text, View } from "react-native";
import { SavingsGoal } from "../../types/finance";
import { calculatePercentage, formatCurrency, formatDate } from "../../lib/utils/format";
import { getIcon } from "../../lib/utils/icons";
import { useSettings } from "../../store/settings";
import { AnimatedProgressBar } from "../shared/AnimatedProgressBar";
import { FinaMascot } from "../shared/FinaMascot";
import { fonts } from "../../lib/constants/fonts";

type Props = {
  goal: SavingsGoal;
  onPress?: () => void;
};

export const SavingsGoalCard = ({ goal, onPress }: Props) => {
  const { theme } = useSettings();
  const progress = calculatePercentage(goal.current_amount, goal.target_amount);
  const Icon = getIcon(goal.icon);
  const completed = progress >= 100 || goal.status === "completed";
  if (completed) {
    return (
      <Pressable onPress={onPress} style={[styles.completed, { backgroundColor: theme.primary }]}>
        <View style={styles.completedCopy}>
          <Text style={styles.completedBadge}>TERCAPAI</Text>
          <Text style={styles.completedTitle}>{goal.name}</Text>
          <Text style={styles.completedMeta}>Goal selesai dalam Finara</Text>
          <AnimatedProgressBar percentage={100} color={theme.success} trackColor="rgba(255,255,255,0.22)" height={7} />
          <Text style={styles.completedAmount}>{formatCurrency(goal.target_amount)} · 100%</Text>
        </View>
        <FinaMascot expression="celebrating" size={82} />
      </Pressable>
    );
  }
  return (
    <Pressable onPress={onPress} style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <View style={styles.row}>
        <View style={[styles.icon, { backgroundColor: `${goal.color}22` }]}>
          <Icon color={goal.color} size={22} />
        </View>
        <View style={styles.titleWrap}>
          <Text style={[styles.title, { color: theme.text }]}>{goal.name}</Text>
          <Text style={[styles.deadline, { color: theme.muted }]}>{goal.deadline ? `Deadline ${formatDate(goal.deadline)}` : "Tanpa deadline"}</Text>
        </View>
        <Text style={[styles.badge, { backgroundColor: `${goal.color}22`, color: goal.color }]}>{goal.status}</Text>
      </View>
      <AnimatedProgressBar percentage={progress} color={goal.color} trackColor={theme.surfaceMuted} height={8} />
      <View style={styles.row}>
        <Text style={[styles.amount, { color: theme.text }]}>{formatCurrency(goal.current_amount)}</Text>
        <Text style={[styles.target, { color: theme.muted }]}>{progress}% dari {formatCurrency(goal.target_amount)}</Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: { borderRadius: 24, borderWidth: 1, gap: 15, padding: 16 },
  completed: { alignItems: "center", borderRadius: 26, flexDirection: "row", gap: 10, overflow: "hidden", padding: 16 },
  completedCopy: { flex: 1, gap: 8 },
  completedBadge: { alignSelf: "flex-start", backgroundColor: "#F5A54A", borderRadius: 999, color: "#fff", fontFamily: fonts.black, fontSize: 10, overflow: "hidden", paddingHorizontal: 9, paddingVertical: 5 },
  completedTitle: { color: "#fff", fontFamily: fonts.black, fontSize: 20 },
  completedMeta: { color: "#BFEAD0", fontFamily: fonts.bold, fontSize: 12 },
  completedAmount: { color: "#D1FAE5", fontFamily: fonts.black, fontSize: 11 },
  row: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", gap: 12 },
  icon: { alignItems: "center", borderRadius: 17, height: 44, justifyContent: "center", width: 44 },
  titleWrap: { flex: 1, gap: 4 },
  title: { fontFamily: fonts.black, fontSize: 16 },
  deadline: { fontFamily: fonts.semibold, fontSize: 12 },
  badge: { borderRadius: 999, fontFamily: fonts.black, fontSize: 11, overflow: "hidden", paddingHorizontal: 9, paddingVertical: 5 },
  amount: { fontFamily: fonts.black, fontSize: 17 },
  target: { fontFamily: fonts.bold, fontSize: 12 },
});
