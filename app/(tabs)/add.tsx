import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, Alert, StyleSheet, View } from "react-native";
import { AppContainer } from "../../src/components/layout/AppContainer";
import { ScreenHeader } from "../../src/components/layout/ScreenHeader";
import { EmptyState } from "../../src/components/shared/EmptyState";
import { TransactionForm } from "../../src/components/transactions/TransactionForm";
import { categoryService } from "../../src/lib/services/categoryService";
import { transactionService } from "../../src/lib/services/transactionService";
import { successTap } from "../../src/lib/utils/haptics";
import { walletService } from "../../src/lib/services/walletService";
import { Category, TransactionInput, Wallet } from "../../src/types/finance";
import { useAuth } from "../../src/store/auth";
import { useSettings } from "../../src/store/settings";

export default function AddTransactionScreen() {
  const { user } = useAuth();
  const { theme } = useSettings();
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    const [nextWallets, nextCategories] = await Promise.all([
      walletService.list(user.id),
      categoryService.list(user.id),
    ]);
    setWallets(nextWallets);
    setCategories(nextCategories);
  }, [user]);

  useFocusEffect(useCallback(() => {
    setLoading(true);
    load().finally(() => setLoading(false));
  }, [load]));

  const submit = async (values: TransactionInput) => {
    if (!user) return;
    setSubmitting(true);
    try {
      await transactionService.createTransaction(user.id, values);
      successTap();
      Alert.alert("Berhasil", "Transaksi tersimpan dan saldo wallet sudah diperbarui.");
      router.replace("/(tabs)/transactions");
    } catch (error) {
      Alert.alert("Gagal menyimpan", error instanceof Error ? error.message : "Coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppContainer>
      <ScreenHeader title="Tambah transaksi" subtitle="Catat pemasukan, pengeluaran, atau transfer" />
      {loading ? <View style={styles.center}><ActivityIndicator color={theme.primary} /></View> : wallets.length === 0 ? (
        <EmptyState title="Belum ada wallet" description="Buat wallet lebih dulu sebelum mencatat transaksi." cta="Tambah wallet" onPress={() => router.push("/wallets")} icon="WalletCards" />
      ) : (
        <TransactionForm wallets={wallets} categories={categories} loading={submitting} onSubmit={submit} />
      )}
    </AppContainer>
  );
}

const styles = StyleSheet.create({
  center: { padding: 24 },
});
