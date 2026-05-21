import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { Plus, X } from "lucide-react-native";
import { BudgetProgressCard } from "../../src/components/budgets/BudgetProgressCard";
import { AppContainer } from "../../src/components/layout/AppContainer";
import { ScreenHeader } from "../../src/components/layout/ScreenHeader";
import { EmptyState } from "../../src/components/shared/EmptyState";
import { Button } from "../../src/components/ui/Button";
import { CurrencyInput } from "../../src/components/ui/CurrencyInput";
import { budgetService } from "../../src/lib/services/budgetService";
import { categoryService } from "../../src/lib/services/categoryService";
import { Category, BudgetUsage } from "../../src/types/finance";
import { useAuth } from "../../src/store/auth";
import { useSettings } from "../../src/store/settings";

export default function BudgetsScreen() {
  const { user } = useAuth();
  const { theme } = useSettings();
  const [usages, setUsages] = useState<BudgetUsage[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryId, setCategoryId] = useState("");
  const [amount, setAmount] = useState(0);
  const [modal, setModal] = useState(false);
  const load = useCallback(async () => {
    if (!user) return;
    const [nextUsage, nextCategories] = await Promise.all([budgetService.usage(user.id), categoryService.list(user.id, "expense")]);
    setUsages(nextUsage);
    setCategories(nextCategories);
    setCategoryId(nextCategories[0]?.id ?? "");
  }, [user]);
  useFocusEffect(useCallback(() => { void load(); }, [load]));
  const create = async () => {
    if (!user || !categoryId || amount <= 0) return;
    const now = new Date();
    await budgetService.create(user.id, { category_id: categoryId, amount, month: now.getMonth() + 1, year: now.getFullYear() });
    setModal(false);
    setAmount(0);
    await load();
  };
  return (
    <AppContainer>
      <ScreenHeader title="Budget bulanan" subtitle="Pantau batas per kategori" back right={<Pressable onPress={() => setModal(true)} style={[styles.iconButton, { backgroundColor: theme.primary }]}><Plus color="#fff" /></Pressable>} />
      {usages.length ? usages.map((usage) => <BudgetProgressCard key={usage.budget.id} usage={usage} />) : (
        <EmptyState title="Belum ada budget" description="Buat budget kategori agar warning 80% dan 100% aktif." cta="Tambah budget" onPress={() => setModal(true)} icon="Landmark" />
      )}
      <Modal visible={modal} transparent animationType="slide">
        <View style={styles.overlay}><View style={[styles.sheet, { backgroundColor: theme.background }]}>
          <View style={styles.sheetHeader}><Text style={[styles.sheetTitle, { color: theme.text }]}>Budget baru</Text><Pressable onPress={() => setModal(false)}><X color={theme.text} /></Pressable></View>
          <View style={styles.wrap}>{categories.map((category) => <Pressable key={category.id} onPress={() => setCategoryId(category.id)} style={[styles.type, { backgroundColor: categoryId === category.id ? theme.primary : theme.surface, borderColor: theme.border }]}><Text style={{ color: categoryId === category.id ? "#fff" : theme.text, fontWeight: "800" }}>{category.name}</Text></Pressable>)}</View>
          <CurrencyInput label="Nominal budget" value={amount} onChangeValue={setAmount} />
          <Button title="Simpan budget" onPress={create} />
        </View></View>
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
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 9 },
  type: { borderRadius: 999, borderWidth: 1, paddingHorizontal: 13, paddingVertical: 9 },
});
