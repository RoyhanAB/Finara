import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { CalendarDays, Landmark, ReceiptText, Settings, Tags, WalletCards } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import { FinancialHealthScoreCard } from "../../src/components/dashboard/FinancialHealthScoreCard";
import { MoneyMoodCard } from "../../src/components/dashboard/MoneyMoodCard";
import { QuestCard } from "../../src/components/dashboard/QuestCard";
import { AppContainer } from "../../src/components/layout/AppContainer";
import { EmptyState } from "../../src/components/shared/EmptyState";
import { FloatingAddButton } from "../../src/components/shared/FloatingAddButton";
import { FloatingCoins } from "../../src/components/shared/FloatingCoins";
import { FinaMascot } from "../../src/components/shared/FinaMascot";
import { MascotBubble } from "../../src/components/shared/MascotBubble";
import { AnimatedCard } from "../../src/components/shared/AnimatedCard";
import { SavingsGoalCard } from "../../src/components/savings/SavingsGoalCard";
import { TransactionItem } from "../../src/components/transactions/TransactionItem";
import { budgetTone, compactCurrency } from "../../src/lib/utils/compactCurrency";
import { categoryService } from "../../src/lib/services/categoryService";
import { reportService } from "../../src/lib/services/reportService";
import { savingsService } from "../../src/lib/services/savingsService";
import { walletService } from "../../src/lib/services/walletService";
import { Category, DashboardSummary, SavingsGoal, Wallet } from "../../src/types/finance";
import { useAuth } from "../../src/store/auth";
import { useSettings } from "../../src/store/settings";
import { fonts } from "../../src/lib/constants/fonts";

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
  const mood =
    summary.budgetWarnings.length > 0
      ? {
          title: "Butuh rem kecil",
          message: "Ada budget yang mulai panas. Fina bantu kasih tanda sebelum lewat batas.",
          expression: "worried" as const,
          color: "#FEF3C7",
        }
      : summary.healthScore.score >= 80
        ? {
            title: "Lagi stabil",
            message: "Uangmu kelihatan rapi hari ini. Pertahankan ritme kecil ini.",
            expression: "proud" as const,
            color: "#DDF8E8",
          }
        : {
            title: "Pelan-pelan rapi",
            message: "Mulai dari catat transaksi kecil. Fina temani biar tidak terasa berat.",
            expression: "neutral" as const,
            color: "#EAF2FF",
          };
  const questProgress = Math.min(100, summary.recentTransactions.length * 34);

  return (
    <AppContainer scroll={false}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={theme.primary} />}
      >
        <AnimatedCard style={styles.heroWrap}>
          <LinearGradient colors={["#FFF7E1", "#E5F9DC", "#FFE1A8"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.heroDiary, { borderColor: theme.border }]}>
            <FloatingCoins density="busy" />
            <View style={styles.heroTop}>
              <View>
                <Text style={[styles.heroMuted, { color: theme.muted }]}>Money diary</Text>
                <Text style={[styles.heroName, { color: theme.text }]}>Pagi, {user?.fullName ?? "Royhan"}</Text>
              </View>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{(user?.fullName ?? "R").slice(0, 1).toUpperCase()}</Text>
              </View>
            </View>

            <View style={styles.balanceTicket}>
              <View style={styles.ticketCopy}>
                <Text style={styles.ticketKicker}>saldo di kantong</Text>
                <Text style={styles.ticketAmount}>{privacyMode ? "Rp ******" : compactCurrency(summary.totalBalance)}</Text>
                <Text style={styles.ticketNote}>{summary.monthIncome >= summary.monthExpense ? "uangmu lagi kalem hari ini" : "Fina siap bantu rapikan"}</Text>
              </View>
              <View style={styles.finaSticker}>
                <FinaMascot expression={summary.healthScore.score >= 80 ? "proud" : summary.budgetWarnings.length ? "worried" : "neutral"} size={96} />
              </View>
            </View>

            <View style={styles.stampRow}>
              <HeroStat label="Masuk" value={compactCurrency(summary.monthIncome)} color="#173C2C" tone="#DDF5DF" />
              <HeroStat label="Keluar" value={compactCurrency(summary.monthExpense)} color="#7E2B1F" tone="#FFD9CE" />
              <HeroStat label="Nabung" value={compactCurrency(summary.savingsTotal)} color="#7A4D00" tone="#FFE7A5" />
            </View>
          </LinearGradient>
        </AnimatedCard>

        <MoneyMoodCard title={mood.title} message={mood.message} expression={mood.expression} color={mood.color} />

        <QuestCard
          title={questProgress >= 100 ? "Ritme catatanmu hidup" : "Catat 3 transaksi"}
          description={questProgress >= 100 ? "Fina sudah punya cukup konteks buat baca kebiasaan hari ini." : "Selesaikan quest kecil ini supaya insight Fina makin akurat."}
          progress={questProgress}
          reward={questProgress >= 100 ? "Badge: Hari ini rapi" : `${summary.recentTransactions.length}/3 transaksi tercatat`}
          completed={questProgress >= 100}
        />

        <View style={styles.afterHeroRow}>
          <Text style={[styles.sectionTitle, { color: theme.text, marginTop: 0 }]}>Kondisi uangmu</Text>
          <Text style={[styles.sectionAction, { color: theme.muted }]}>Hari ini</Text>
        </View>
        <FinancialHealthScoreCard health={summary.healthScore} />

        <Text style={[styles.sectionTitle, { color: theme.text }]}>Aksi cepat</Text>
        <View style={styles.quickGrid}>
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Pressable key={item.label} onPress={() => router.push(item.href)} style={[styles.quick, { backgroundColor: theme.surface, borderColor: theme.border, shadowColor: theme.shadow }]}>
                <View style={[styles.quickIcon, { backgroundColor: theme.secondary }]}>
                  <Icon color={theme.primary} size={18} />
                </View>
                <Text style={[styles.quickText, { color: theme.text }]}>{item.label}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.sectionTitle, { color: theme.text }]}>Insight</Text>
        {summary.insights.slice(0, 2).map((insight, index) => (
          <MascotBubble key={insight} expression={index === 0 ? "neutral" : "happy"} message={insight} delay={80 + index * 70} />
        ))}

        {summary.budgetWarnings.length ? (
          <View style={styles.warningWrap}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Budget bulan ini</Text>
            {summary.budgetWarnings.slice(0, 2).map((warning) => {
              const tone = budgetTone(warning.percentage);
              return (
                <AnimatedCard key={warning.budget.id} style={[styles.budgetWarning, { backgroundColor: tone.background, borderColor: `${tone.color}55` }]}>
                  <FinaMascot expression={warning.percentage >= 100 ? "panic" : "worried"} size={48} />
                  <View style={styles.warningCopy}>
                    <Text style={[styles.warningLabel, { color: tone.color }]}>Peringatan Budget</Text>
                    <Text style={[styles.warningText, { color: "#78350F" }]}>Budget {warning.category?.name ?? "kategori"} sudah {warning.percentage}% terpakai.</Text>
                  </View>
                </AnimatedCard>
              );
            })}
          </View>
        ) : null}

        <Text style={[styles.sectionTitle, { color: theme.text }]}>Target tabungan aktif</Text>
        {goals.length ? goals.slice(0, 3).map((goal) => <SavingsGoalCard key={goal.id} goal={goal} />) : (
          <EmptyState title="Belum ada target tabungan" description="Belum ada target. Aku bantu mulai dari target kecil dulu, ya." cta="Buat target" onPress={() => router.push("/(tabs)/savings")} icon="PiggyBank" />
        )}

        <Text style={[styles.sectionTitle, { color: theme.text }]}>Transaksi terbaru</Text>
        {summary.recentTransactions.length ? summary.recentTransactions.map((tx) => (
          <TransactionItem key={tx.id} transaction={tx} wallet={wallets.find((wallet) => wallet.id === tx.wallet_id)} category={categories.find((category) => category.id === tx.category_id)} />
        )) : (
          <EmptyState title="Belum ada transaksi" description="Belum ada transaksi. Aku bantu mulai rapikan keuanganmu." cta="Tambah transaksi" onPress={() => router.push("/(tabs)/add")} icon="ReceiptText" />
        )}
      </ScrollView>
      <FloatingAddButton />
    </AppContainer>
  );
}

const HeroStat = ({ label, value, color, tone }: { label: string; value: string; color: string; tone: string }) => (
  <View style={[styles.heroStat, { backgroundColor: tone }]}>
    <Text style={[styles.heroStatLabel, { color }]}>{label}</Text>
    <Text style={[styles.heroStatValue, { color }]}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  content: { gap: 16, padding: 16, paddingBottom: 120 },
  heroWrap: { marginTop: 2 },
  heroDiary: { borderRadius: 36, borderWidth: 1, minHeight: 318, overflow: "hidden", padding: 18 },
  heroTop: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", paddingTop: 4 },
  heroMuted: { fontFamily: fonts.semibold, fontSize: 12 },
  heroName: { fontFamily: fonts.display, fontSize: 28, marginTop: 0 },
  avatar: { alignItems: "center", backgroundColor: "#173C2C", borderRadius: 999, height: 38, justifyContent: "center", width: 38 },
  avatarText: { color: "#FFF7E1", fontFamily: fonts.black, fontSize: 13 },
  balanceTicket: { alignItems: "center", backgroundColor: "#17211D", borderRadius: 32, flexDirection: "row", gap: 8, marginTop: 24, minHeight: 154, overflow: "hidden", padding: 18, transform: [{ rotate: "-1.2deg" }] },
  ticketCopy: { flex: 1, gap: 6, transform: [{ rotate: "1.2deg" }] },
  ticketKicker: { color: "rgba(255,247,225,0.55)", fontFamily: fonts.black, fontSize: 10, letterSpacing: 1.4, textTransform: "uppercase" },
  ticketAmount: { color: "#FFF7E1", fontFamily: fonts.display, fontSize: 44, letterSpacing: 0 },
  ticketNote: { color: "#BEE8C8", fontFamily: fonts.semibold, fontSize: 12 },
  finaSticker: { alignItems: "center", backgroundColor: "#FFF7E1", borderRadius: 28, height: 112, justifyContent: "flex-end", overflow: "hidden", transform: [{ rotate: "4deg" }], width: 94 },
  stampRow: { flexDirection: "row", gap: 8, marginTop: 18 },
  heroStat: { borderColor: "rgba(23,33,29,0.1)", borderRadius: 18, borderWidth: 1, flex: 1, gap: 3, paddingHorizontal: 10, paddingVertical: 10, transform: [{ rotate: "1deg" }] },
  heroStatLabel: { fontFamily: fonts.black, fontSize: 9, letterSpacing: 0.8, textTransform: "uppercase" },
  heroStatValue: { fontFamily: fonts.black, fontSize: 12 },
  afterHeroRow: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", marginTop: 2 },
  sectionAction: { fontFamily: fonts.extrabold, fontSize: 12 },
  quickGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  quick: { alignItems: "center", borderRadius: 20, borderWidth: 1, elevation: 3, flexBasis: "31%", gap: 7, paddingVertical: 12, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.05, shadowRadius: 16 },
  quickIcon: { alignItems: "center", borderRadius: 14, height: 34, justifyContent: "center", width: 34 },
  quickText: { fontFamily: fonts.extrabold, fontSize: 11 },
  sectionTitle: { fontFamily: fonts.black, fontSize: 17, marginTop: 6 },
  warningWrap: { gap: 10 },
  budgetWarning: { alignItems: "center", borderRadius: 18, borderWidth: 1, flexDirection: "row", gap: 12, padding: 12 },
  warningCopy: { flex: 1, gap: 3 },
  warningLabel: { fontFamily: fonts.black, fontSize: 10, letterSpacing: 0.8, textTransform: "uppercase" },
  warningText: { fontFamily: fonts.extrabold, fontSize: 13, lineHeight: 18 },
});
