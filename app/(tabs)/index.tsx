import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { CalendarDays, Landmark, ReceiptText, Settings, Tags, WalletCards } from "lucide-react-native";
import { FinancialHealthScoreCard } from "../../src/components/dashboard/FinancialHealthScoreCard";
import { InsightCard } from "../../src/components/dashboard/InsightCard";
import { StatCard } from "../../src/components/dashboard/StatCard";
import { AppContainer } from "../../src/components/layout/AppContainer";
import { ScreenHeader } from "../../src/components/layout/ScreenHeader";
import { EmptyState } from "../../src/components/shared/EmptyState";
import { FloatingAddButton } from "../../src/components/shared/FloatingAddButton";
import { SavingsGoalCard } from "../../src/components/savings/SavingsGoalCard";
import { TransactionItem } from "../../src/components/transactions/TransactionItem";
import { WalletCard } from "../../src/components/wallets/WalletCard";
import { formatCurrency, maskCurrencyIfPrivate } from "../../src/lib/utils/format";
import { categoryService } from "../../src/lib/services/categoryService";
import { reportService } from "../../src/lib/services/reportService";
import { savingsService } from "../../src/lib/services/savingsService";
import { walletService } from "../../src/lib/services/walletService";
import { Category, DashboardSummary, SavingsGoal, Wallet } from "../../src/types/finance";
import { useAuth } from "../../src/store/auth";
import { useSettings } from "../../src/store/settings";

const quickLinks = [
  { label: "Wallet", href: "/wallets", icon: WalletCards },
  { label: "Kategori", href: "/categories", icon: Tags },
  { label: "Budget", href: "/budgets", icon: Landmark },
  { label: "Tagihan", href: "/bills", icon: ReceiptText },
  { label: "Kalender", href: "/calendar", icon: CalendarDays },
  { label: "Setting", href: "/settings", icon: Settings },
] as const;

export default function DashboardScreen() {
  const { user } = useAuth();
  const { theme, privacyMode } = useSettings();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    const [nextSummary, nextWallets, nextGoals, nextCategories] = await Promise.all([
      reportService.calculateDashboardSummary(user.id),
      walletService.list(user.id),
      savingsService.list(user.id),
      categoryService.list(user.id),
    ]);
    setSummary(nextSummary);
    setWallets(nextWallets);
    setGoals(nextGoals);
    setCategories(nextCategories);
  }, [user]);

  useFocusEffect(useCallback(() => {
    setLoading(true);
    load().finally(() => setLoading(false));
  }, [load]));

  const refresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  if (loading || !summary) {
    return (
      <AppContainer scroll={false}>
        <View style={styles.center}><ActivityIndicator color={theme.primary} /></View>
      </AppContainer>
    );
  }

  return (
    <AppContainer scroll={false}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={theme.primary} />}
      >
        <ScreenHeader title="Selamat datang kembali" subtitle={user?.fullName ?? "Royhan"} />
        <View style={[styles.balanceCard, { backgroundColor: theme.primary }]}>
          <Text style={styles.balanceLabel}>Total Saldo</Text>
          <Text style={styles.balance}>{maskCurrencyIfPrivate(summary.totalBalance, privacyMode)}</Text>
          <Text style={styles.balanceCaption}>Kelola uangmu lebih tenang, terarah, dan terukur.</Text>
        </View>
        <View style={styles.statsRow}>
          <StatCard label="Pemasukan" value={formatCurrency(summary.monthIncome)} />
          <StatCard label="Pengeluaran" value={formatCurrency(summary.monthExpense)} tone="red" />
        </View>
        <View style={styles.statsRow}>
          <StatCard label="Tabungan" value={formatCurrency(summary.savingsTotal)} tone="blue" />
          <StatCard label="Sisa Budget" value={formatCurrency(summary.remainingBudget)} tone="amber" />
        </View>
        <FinancialHealthScoreCard health={summary.healthScore} />

        <View style={styles.quickGrid}>
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Pressable key={item.label} onPress={() => router.push(item.href)} style={[styles.quick, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <Icon color={theme.primary} size={20} />
                <Text style={[styles.quickText, { color: theme.text }]}>{item.label}</Text>
              </Pressable>
            );
          })}
        </View>

        {wallets.length > 0 ? <WalletCard wallet={wallets[0]} onPress={() => router.push("/wallets")} /> : null}

        <Text style={[styles.sectionTitle, { color: theme.text }]}>Insight</Text>
        {summary.insights.map((insight) => <InsightCard key={insight} text={insight} />)}

        <Text style={[styles.sectionTitle, { color: theme.text }]}>Target tabungan aktif</Text>
        {goals.length ? goals.slice(0, 3).map((goal) => <SavingsGoalCard key={goal.id} goal={goal} />) : (
          <EmptyState title="Belum ada target tabungan" description="Buat target pertama supaya progres tabungan lebih terlihat." cta="Buat target" onPress={() => router.push("/(tabs)/savings")} icon="PiggyBank" />
        )}

        <Text style={[styles.sectionTitle, { color: theme.text }]}>Transaksi terbaru</Text>
        {summary.recentTransactions.length ? summary.recentTransactions.map((tx) => (
          <TransactionItem key={tx.id} transaction={tx} wallet={wallets.find((wallet) => wallet.id === tx.wallet_id)} category={categories.find((category) => category.id === tx.category_id)} />
        )) : (
          <EmptyState title="Belum ada transaksi" description="Mulai catat transaksi pertamamu hari ini." cta="Tambah transaksi" onPress={() => router.push("/(tabs)/add")} icon="ReceiptText" />
        )}
      </ScrollView>
      <FloatingAddButton />
    </AppContainer>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  content: { gap: 16, padding: 20, paddingBottom: 120 },
  balanceCard: { borderRadius: 30, gap: 8, padding: 22 },
  balanceLabel: { color: "#D1FAE5", fontSize: 13, fontWeight: "800" },
  balance: { color: "#fff", fontSize: 34, fontWeight: "900" },
  balanceCaption: { color: "#ECFDF5", fontSize: 13, fontWeight: "700" },
  statsRow: { flexDirection: "row", gap: 12 },
  quickGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  quick: { alignItems: "center", borderRadius: 18, borderWidth: 1, flexBasis: "31%", gap: 7, paddingVertical: 14 },
  quickText: { fontSize: 12, fontWeight: "800" },
  sectionTitle: { fontSize: 18, fontWeight: "900", marginTop: 6 },
});
