import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Text, StyleSheet } from "react-native";
import { AppContainer } from "../../src/components/layout/AppContainer";
import { ScreenHeader } from "../../src/components/layout/ScreenHeader";
import { EmptyState } from "../../src/components/shared/EmptyState";
import { TransactionItem } from "../../src/components/transactions/TransactionItem";
import { transactionService } from "../../src/lib/services/transactionService";
import { formatCurrency, formatDate } from "../../src/lib/utils/format";
import { Transaction } from "../../src/types/finance";
import { useSettings } from "../../src/store/settings";

export default function TransactionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { theme } = useSettings();
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  useEffect(() => { if (id) void transactionService.findById(id).then(setTransaction); }, [id]);
  return (
    <AppContainer>
      <ScreenHeader title="Detail transaksi" back />
      {transaction ? (
        <>
          <TransactionItem transaction={transaction} />
          <Text style={[styles.title, { color: theme.text }]}>Informasi</Text>
          <Text style={[styles.meta, { color: theme.muted }]}>Jenis: {transaction.type}</Text>
          <Text style={[styles.meta, { color: theme.muted }]}>Nominal: {formatCurrency(transaction.amount)}</Text>
          <Text style={[styles.meta, { color: theme.muted }]}>Tanggal: {formatDate(transaction.date)}</Text>
          <Text style={[styles.meta, { color: theme.muted }]}>Catatan: {transaction.note ?? "-"}</Text>
        </>
      ) : <EmptyState title="Transaksi tidak ditemukan" description="Data ini tidak tersedia atau sudah dihapus." icon="ReceiptText" />}
    </AppContainer>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 18, fontWeight: "900" },
  meta: { fontSize: 14, fontWeight: "700" },
});
