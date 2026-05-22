import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { AppContainer } from "../../src/components/layout/AppContainer";
import { ScreenHeader } from "../../src/components/layout/ScreenHeader";
import { EmptyState } from "../../src/components/shared/EmptyState";
import { MascotBubble } from "../../src/components/shared/MascotBubble";
import { StatCard } from "../../src/components/dashboard/StatCard";
import { ReportChart } from "../../src/components/reports/ReportChart";
import { TransactionItem } from "../../src/components/transactions/TransactionItem";
import { formatCurrency } from "../../src/lib/utils/format";
import { reportService } from "../../src/lib/services/reportService";
import { transactionService } from "../../src/lib/services/transactionService";
import { ReportSummary, Transaction } from "../../src/types/finance";
import { useAuth } from "../../src/store/auth";
import { useSettings } from "../../src/store/settings";
import { fonts } from "../../src/lib/constants/fonts";

export default function ReportsScreen() {
  const { user } = useAuth();
  const { theme } = useSettings();
  const [report, setReport] = useState<ReportSummary | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    const [nextReport, allTransactions] = await Promise.all([
      reportService.monthlyReport(user.id),
      transactionService.list(user.id),
    ]);
    setReport(nextReport);
    setTransactions(allTransactions);
  }, [user]);

  useFocusEffect(useCallback(() => {
    setLoading(true);
    load().finally(() => setLoading(false));
  }, [load]));

  if (loading || !report) {
    return <AppContainer><ActivityIndicator color={theme.primary} /></AppContainer>;
  }

  return (
    <AppContainer>
      <ScreenHeader title="Laporan" subtitle="Ringkasan bulan ini dan insight otomatis" />
      {transactions.length === 0 ? (
        <EmptyState title="Belum ada laporan" description="Laporan akan terbentuk otomatis dari transaksi yang kamu catat." icon="ChartPie" />
      ) : (
        <>
          <View style={styles.statsRow}>
            <StatCard label="Income" value={formatCurrency(report.income)} />
            <StatCard label="Expense" value={formatCurrency(report.expense)} tone="red" />
          </View>
          <View style={styles.statsRow}>
            <StatCard label="Net" value={formatCurrency(report.net)} tone="blue" />
            <StatCard label="Saving rate" value={`${report.savingRate}%`} tone="amber" />
          </View>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Pengeluaran per kategori</Text>
          <ReportChart type="pie" data={report.expenseByCategory} />
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Trend kategori</Text>
          <ReportChart type="line" data={report.expenseByCategory.slice(0, 5)} />
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Insight</Text>
          {report.insights.map((insight, index) => <MascotBubble key={insight} expression={index === 0 ? "proud" : "neutral"} message={insight} />)}
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Top 5 pengeluaran</Text>
          {report.topExpenses.map((tx) => <TransactionItem key={tx.id} transaction={tx} />)}
        </>
      )}
    </AppContainer>
  );
}

const styles = StyleSheet.create({
  statsRow: { flexDirection: "row", gap: 12 },
  sectionTitle: { fontFamily: fonts.black, fontSize: 18, marginTop: 6 },
});
