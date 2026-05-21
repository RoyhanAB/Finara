import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Text, StyleSheet } from "react-native";
import { AppContainer } from "../../src/components/layout/AppContainer";
import { ScreenHeader } from "../../src/components/layout/ScreenHeader";
import { EmptyState } from "../../src/components/shared/EmptyState";
import { SavingsGoalCard } from "../../src/components/savings/SavingsGoalCard";
import { estimateMonthlySaving, savingsService } from "../../src/lib/services/savingsService";
import { formatCurrency } from "../../src/lib/utils/format";
import { SavingsGoal } from "../../src/types/finance";
import { useAuth } from "../../src/store/auth";
import { useSettings } from "../../src/store/settings";

export default function GoalDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { theme } = useSettings();
  const [goal, setGoal] = useState<SavingsGoal | null>(null);
  useEffect(() => {
    if (!user || !id) return;
    void savingsService.list(user.id).then((goals) => setGoal(goals.find((item) => item.id === id) ?? null));
  }, [id, user]);
  return (
    <AppContainer>
      <ScreenHeader title="Detail target" back />
      {goal ? (
        <>
          <SavingsGoalCard goal={goal} />
          <Text style={[styles.title, { color: theme.text }]}>Estimasi setoran bulanan</Text>
          <Text style={[styles.amount, { color: theme.primary }]}>{formatCurrency(estimateMonthlySaving(goal))}</Text>
        </>
      ) : <EmptyState title="Target tidak ditemukan" description="Data target ini tidak tersedia." icon="PiggyBank" />}
    </AppContainer>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 18, fontWeight: "900" },
  amount: { fontSize: 24, fontWeight: "900" },
});
