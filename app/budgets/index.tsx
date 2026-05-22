import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { Plus, X } from "lucide-react-native";
import { BudgetProgressCard } from "../../src/components/budgets/BudgetProgressCard";
import { AppContainer } from "../../src/components/layout/AppContainer";
import { ScreenHeader } from "../../src/components/layout/ScreenHeader";
import { EmptyState } from "../../src/components/shared/EmptyState";
import { MascotBubble } from "../../src/components/shared/MascotBubble";
import { Button } from "../../src/components/ui/Button";
import { CurrencyInput } from "../../src/components/ui/CurrencyInput";
import { budgetService } from "../../src/lib/services/budgetService";
import { categoryService } from "../../src/lib/services/categoryService";
import { budgetTone, compactCurrency } from "../../src/lib/utils/compactCurrency";
import { Category, BudgetUsage } from "../../src/types/finance";
import { useAuth } from "../../src/store/auth";
import { useSettings } from "../../src/store/settings";
import { fonts } from "../../src/lib/constants/fonts";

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
  const totalLimit = usages.reduce((sum, item) => sum + item.budget.amount, 0);
  const totalUsed = usages.reduce((sum, item) => sum + item.used, 0);
  const totalPercentage = totalLimit > 0 ? Math.round((totalUsed / totalLimit) * 100) : 0;
  const warnCount = usages.filter((item) => item.percentage >= 80).length;
  const tone = budgetTone(totalPercentage);
  return (
    <AppContainer>
      <ScreenHeader title="Budget bulanan" subtitle="Pantau batas per kategori" back right={<Pressable onPress={() => setModal(true)} style={[styles.iconButton, { backgroundColor: theme.primary }]}><Plus color="#fff" /></Pressable>} />
      {usages.length ? (
        <>
          <View style={[styles.overview, { backgroundColor: theme.primary }]}>
            <View>
              <Text style={styles.overviewLabel}>Terpakai</Text>
              <Text style={styles.overviewAmount}>{compactCurrency(totalUsed)}</Text>
              <Text style={styles.overviewMeta}>dari {compactCurrency(totalLimit)}</Text>
            </View>
            <View style={[styles.ring, { borderColor: tone.color }]}>
              <Text style={styles.ringText}>{totalPercentage}%</Text>
            </View>
          </View>
          {warnCount > 0 ? (
            <MascotBubble expression={totalPercentage >= 100 ? "panic" : "worried"} tone={totalPercentage >= 100 ? "danger" : "warning"} title="Perhatian" message={warnCount === 1 ? "Ada satu budget yang mulai kritis. Cek sebelum kebablasan." : `${warnCount} kategori mendekati atau melewati batas budget.`} />
          ) : null}
          {usages.map((usage) => <BudgetProgressCard key={usage.budget.id} usage={usage} />)}
        </>
      ) : (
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
  overview: { alignItems: "center", borderRadius: 26, flexDirection: "row", justifyContent: "space-between", overflow: "hidden", padding: 20 },
  overviewLabel: { color: "rgba(255,255,255,0.55)", fontFamily: fonts.black, fontSize: 10, letterSpacing: 1.1, textTransform: "uppercase" },
  overviewAmount: { color: "#fff", fontFamily: fonts.black, fontSize: 34, marginTop: 3 },
  overviewMeta: { color: "rgba(255,255,255,0.55)", fontFamily: fonts.bold, fontSize: 12, marginTop: 4 },
  ring: { alignItems: "center", borderRadius: 999, borderWidth: 8, height: 72, justifyContent: "center", width: 72 },
  ringText: { color: "#fff", fontFamily: fonts.black, fontSize: 15 },
  overlay: { backgroundColor: "rgba(0,0,0,0.35)", flex: 1, justifyContent: "flex-end" },
  sheet: { borderTopLeftRadius: 30, borderTopRightRadius: 30, gap: 15, padding: 20, paddingBottom: 34 },
  sheetHeader: { alignItems: "center", flexDirection: "row", justifyContent: "space-between" },
  sheetTitle: { fontFamily: fonts.black, fontSize: 20 },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 9 },
  type: { borderRadius: 999, borderWidth: 1, paddingHorizontal: 13, paddingVertical: 9 },
});
