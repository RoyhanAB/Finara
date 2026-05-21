import { useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { BillCard } from "../../src/components/bills/BillCard";
import { DebtCard } from "../../src/components/debts/DebtCard";
import { AppContainer } from "../../src/components/layout/AppContainer";
import { ScreenHeader } from "../../src/components/layout/ScreenHeader";
import { EmptyState } from "../../src/components/shared/EmptyState";
import { TransactionItem } from "../../src/components/transactions/TransactionItem";
import { billService } from "../../src/lib/services/billService";
import { debtService } from "../../src/lib/services/debtService";
import { transactionService } from "../../src/lib/services/transactionService";
import { formatDate } from "../../src/lib/utils/format";
import { Bill, Debt, Transaction } from "../../src/types/finance";
import { useAuth } from "../../src/store/auth";
import { useSettings } from "../../src/store/settings";

type CalendarItem = { date: string; type: "transaction"; value: Transaction } | { date: string; type: "bill"; value: Bill } | { date: string; type: "debt"; value: Debt };

export default function CalendarScreen() {
  const { user } = useAuth();
  const { theme } = useSettings();
  const [items, setItems] = useState<CalendarItem[]>([]);
  const load = useCallback(async () => {
    if (!user) return;
    const [transactions, bills, debts] = await Promise.all([transactionService.list(user.id), billService.list(user.id), debtService.list(user.id)]);
    setItems([
      ...transactions.map((value) => ({ date: value.date, type: "transaction" as const, value })),
      ...bills.map((value) => ({ date: value.due_date, type: "bill" as const, value })),
      ...debts.filter((value) => value.due_date).map((value) => ({ date: value.due_date ?? "", type: "debt" as const, value })),
    ].sort((a, b) => b.date.localeCompare(a.date)));
  }, [user]);
  useFocusEffect(useCallback(() => { void load(); }, [load]));
  const grouped = useMemo(() => items.reduce<Record<string, CalendarItem[]>>((acc, item) => {
    const key = formatDate(item.date);
    acc[key] = [...(acc[key] ?? []), item];
    return acc;
  }, {}), [items]);
  return (
    <AppContainer>
      <ScreenHeader title="Kalender keuangan" subtitle="Transaksi, tagihan, dan jatuh tempo" back />
      {items.length === 0 ? <EmptyState title="Kalender masih kosong" description="Tanggal transaksi, tagihan, dan hutang/piutang akan dikelompokkan di sini." icon="CalendarDays" /> : Object.entries(grouped).map(([date, values]) => (
        <View key={date} style={styles.group}>
          <Text style={[styles.date, { color: theme.text }]}>{date}</Text>
          {values.map((item) => {
            if (item.type === "transaction") return <TransactionItem key={`t-${item.value.id}`} transaction={item.value} />;
            if (item.type === "bill") return <BillCard key={`b-${item.value.id}`} bill={item.value} />;
            return <DebtCard key={`d-${item.value.id}`} debt={item.value} />;
          })}
        </View>
      ))}
    </AppContainer>
  );
}

const styles = StyleSheet.create({
  group: { gap: 10 },
  date: { fontSize: 16, fontWeight: "900" },
});
