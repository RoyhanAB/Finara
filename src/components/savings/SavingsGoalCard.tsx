import { Pressable, StyleSheet, Text, View } from "react-native";
import { SavingsGoal } from "../../types/finance";
import { calculatePercentage, formatCurrency, formatDate } from "../../lib/utils/format";
import { getIcon } from "../../lib/utils/icons";
import { useSettings } from "../../store/settings";

type Props = {
  goal: SavingsGoal;
  onPress?: () => void;
};

export const SavingsGoalCard = ({ goal, onPress }: Props) => {
  const { theme } = useSettings();
  const progress = calculatePercentage(goal.current_amount, goal.target_amount);
  const Icon = getIcon(goal.icon);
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
      <View style={[styles.track, { backgroundColor: theme.surfaceMuted }]}>
        <View style={[styles.fill, { backgroundColor: goal.color, width: `${progress}%` }]} />
      </View>
      <View style={styles.row}>
        <Text style={[styles.amount, { color: theme.text }]}>{formatCurrency(goal.current_amount)}</Text>
        <Text style={[styles.target, { color: theme.muted }]}>{progress}% dari {formatCurrency(goal.target_amount)}</Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: { borderRadius: 24, borderWidth: 1, gap: 15, padding: 16 },
  row: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", gap: 12 },
  icon: { alignItems: "center", borderRadius: 17, height: 44, justifyContent: "center", width: 44 },
  titleWrap: { flex: 1, gap: 4 },
  title: { fontSize: 16, fontWeight: "900" },
  deadline: { fontSize: 12, fontWeight: "600" },
  badge: { borderRadius: 999, fontSize: 11, fontWeight: "900", overflow: "hidden", paddingHorizontal: 9, paddingVertical: 5 },
  track: { borderRadius: 999, height: 10, overflow: "hidden" },
  fill: { borderRadius: 999, height: "100%" },
  amount: { fontSize: 17, fontWeight: "900" },
  target: { fontSize: 12, fontWeight: "700" },
});
