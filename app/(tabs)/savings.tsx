import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, Alert, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { Plus, X } from "lucide-react-native";
import { AppContainer } from "../../src/components/layout/AppContainer";
import { ScreenHeader } from "../../src/components/layout/ScreenHeader";
import { EmptyState } from "../../src/components/shared/EmptyState";
import { MascotBubble } from "../../src/components/shared/MascotBubble";
import { SavingsGoalCard } from "../../src/components/savings/SavingsGoalCard";
import { Button } from "../../src/components/ui/Button";
import { CurrencyInput } from "../../src/components/ui/CurrencyInput";
import { DateInput } from "../../src/components/ui/DateInput";
import { TextField } from "../../src/components/ui/TextField";
import { savingsService } from "../../src/lib/services/savingsService";
import { successTap } from "../../src/lib/utils/haptics";
import { SavingsGoal } from "../../src/types/finance";
import { useAuth } from "../../src/store/auth";
import { useSettings } from "../../src/store/settings";

export default function SavingsScreen() {
  const { user } = useAuth();
  const { theme } = useSettings();
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [name, setName] = useState("");
  const [target, setTarget] = useState(0);
  const [deadline, setDeadline] = useState(new Date().toISOString());

  const load = useCallback(async () => {
    if (!user) return;
    setGoals(await savingsService.list(user.id));
  }, [user]);

  useFocusEffect(useCallback(() => {
    setLoading(true);
    load().finally(() => setLoading(false));
  }, [load]));

  const createGoal = async () => {
    if (!user) return;
    if (!name || target <= 0) {
      Alert.alert("Data belum lengkap", "Nama dan nominal target wajib diisi.");
      return;
    }
    await savingsService.create(user.id, { name, target_amount: target, deadline });
    successTap();
    setName("");
    setTarget(0);
    setModal(false);
    await load();
  };

  return (
    <AppContainer>
      <ScreenHeader
        title="Target tabungan"
        subtitle="Pantau tujuan dan progres dana"
        right={<Pressable onPress={() => setModal(true)} style={[styles.iconButton, { backgroundColor: theme.primary }]}><Plus color="#fff" size={22} /></Pressable>}
      />
      {loading ? <ActivityIndicator color={theme.primary} /> : goals.length ? (
        <>
          {goals.some((goal) => goal.status === "completed" || goal.current_amount >= goal.target_amount) ? (
            <MascotBubble expression="celebrating" tone="success" title="Goal tercapai" message="Yes! Ada target yang selesai. Ini momentum bagus buat lanjut ke target berikutnya." />
          ) : (
            <MascotBubble expression="happy" title="Semangat nabung" message="Goal kamu makin dekat. Sedikit demi sedikit tetap terasa hasilnya." />
          )}
          {goals.map((goal) => <SavingsGoalCard key={goal.id} goal={goal} />)}
        </>
      ) : (
        <EmptyState title="Belum ada target tabungan" description="Buat target seperti dana darurat, liburan, atau DP rumah." cta="Buat target" onPress={() => setModal(true)} icon="PiggyBank" />
      )}
      <Modal visible={modal} animationType="slide" transparent onRequestClose={() => setModal(false)}>
        <View style={styles.overlay}>
          <View style={[styles.sheet, { backgroundColor: theme.background }]}>
            <View style={styles.sheetHeader}>
              <Text style={[styles.sheetTitle, { color: theme.text }]}>Target baru</Text>
              <Pressable onPress={() => setModal(false)}><X color={theme.text} size={24} /></Pressable>
            </View>
            <TextField label="Nama target" value={name} onChangeText={setName} placeholder="Dana darurat" />
            <CurrencyInput label="Nominal target" value={target} onChangeValue={setTarget} />
            <DateInput label="Deadline" value={deadline} onChange={setDeadline} />
            <Button title="Simpan target" onPress={createGoal} />
          </View>
        </View>
      </Modal>
    </AppContainer>
  );
}

const styles = StyleSheet.create({
  iconButton: { alignItems: "center", borderRadius: 17, height: 44, justifyContent: "center", width: 44 },
  overlay: { backgroundColor: "rgba(0,0,0,0.35)", flex: 1, justifyContent: "flex-end" },
  sheet: { borderTopLeftRadius: 30, borderTopRightRadius: 30, gap: 15, padding: 20, paddingBottom: 34 },
  sheetHeader: { alignItems: "center", flexDirection: "row", justifyContent: "space-between" },
  sheetTitle: { fontSize: 20, fontWeight: "900" },
});
