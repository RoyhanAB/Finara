import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Text, StyleSheet } from "react-native";
import { AppContainer } from "../../src/components/layout/AppContainer";
import { ScreenHeader } from "../../src/components/layout/ScreenHeader";
import { EmptyState } from "../../src/components/shared/EmptyState";
import { TransactionItem } from "../../src/components/transactions/TransactionItem";
import { WalletCard } from "../../src/components/wallets/WalletCard";
import { transactionService } from "../../src/lib/services/transactionService";
import { walletService } from "../../src/lib/services/walletService";
import { Transaction, Wallet } from "../../src/types/finance";
import { useAuth } from "../../src/store/auth";
import { useSettings } from "../../src/store/settings";

export default function WalletDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { theme } = useSettings();
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    if (!user || !id) return;
    void Promise.all([walletService.get(id), transactionService.list(user.id)]).then(([nextWallet, allTransactions]) => {
      setWallet(nextWallet);
      setTransactions(allTransactions.filter((tx) => tx.wallet_id === id || tx.destination_wallet_id === id));
    });
  }, [id, user]);

  return (
    <AppContainer>
      <ScreenHeader title="Detail wallet" back />
      {wallet ? <WalletCard wallet={wallet} /> : <EmptyState title="Wallet tidak ditemukan" description="Data wallet ini tidak tersedia." icon="WalletCards" />}
      <Text style={[styles.title, { color: theme.text }]}>Riwayat transaksi</Text>
      {transactions.length ? transactions.map((tx) => <TransactionItem key={tx.id} transaction={tx} wallet={wallet} />) : (
        <EmptyState title="Belum ada transaksi wallet" description="Transaksi yang memakai wallet ini akan tampil di sini." icon="ReceiptText" />
      )}
    </AppContainer>
  );
}

const styles = StyleSheet.create({ title: { fontSize: 18, fontWeight: "900" } });
