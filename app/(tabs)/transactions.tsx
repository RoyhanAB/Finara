import { router, useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Search } from "lucide-react-native";
import { AppContainer } from "../../src/components/layout/AppContainer";
import { ScreenHeader } from "../../src/components/layout/ScreenHeader";
import { EmptyState } from "../../src/components/shared/EmptyState";
import { MascotBubble } from "../../src/components/shared/MascotBubble";
import { TransactionItem } from "../../src/components/transactions/TransactionItem";
import { compactCurrency } from "../../src/lib/utils/compactCurrency";
import { categoryService } from "../../src/lib/services/categoryService";
import { transactionService } from "../../src/lib/services/transactionService";
import { walletService } from "../../src/lib/services/walletService";
import { Category, Transaction, TransactionType, Wallet } from "../../src/types/finance";
import { useAuth } from "../../src/store/auth";
import { useSettings } from "../../src/store/settings";
import { fonts } from "../../src/lib/constants/fonts";

const filters: Array<TransactionType | "all"> = ["all", "income", "expense", "transfer"];

export default function TransactionsScreen() {
  const { user } = useAuth();
  const { theme } = useSettings();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<TransactionType | "all">("all");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    const [nextTransactions, nextWallets, nextCategories] = await Promise.all([
      transactionService.list(user.id),
      walletService.list(user.id),
      categoryService.list(user.id),
    ]);
    setTransactions(nextTransactions);
    setWallets(nextWallets);
    setCategories(nextCategories);
  }, [user]);

  useFocusEffect(useCallback(() => {
    setLoading(true);
    load().finally(() => setLoading(false));
  }, [load]));

  const visible = useMemo(() => transactions.filter((tx) => {
    if (filter !== "all" && tx.type !== filter) return false;
    const category = categories.find((item) => item.id === tx.category_id)?.name ?? "";
    const wallet = wallets.find((item) => item.id === tx.wallet_id)?.name ?? "";
    return `${tx.note ?? ""} ${category} ${wallet}`.toLowerCase().includes(query.toLowerCase());
  }), [categories, filter, query, transactions, wallets]);
  const income = visible.filter((tx) => tx.type === "income").reduce((sum, tx) => sum + tx.amount, 0);
  const expense = visible.filter((tx) => tx.type === "expense").reduce((sum, tx) => sum + tx.amount, 0);

  return (
    <AppContainer>
      <ScreenHeader title="Transaksi" subtitle="Cari, filter, dan cek histori uangmu" />
      <View style={[styles.summary, { backgroundColor: theme.primary }]}>
        <View>
          <Text style={styles.summaryLabel}>Dalam filter ini</Text>
          <Text style={styles.summaryAmount}>{compactCurrency(income - expense)}</Text>
        </View>
        <View style={styles.summaryRight}>
          <Text style={styles.summaryMini}>Masuk {compactCurrency(income)}</Text>
          <Text style={styles.summaryMini}>Keluar {compactCurrency(expense)}</Text>
        </View>
      </View>
      <View style={[styles.search, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Search color={theme.muted} size={18} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Cari transaksi"
          placeholderTextColor={theme.muted}
          style={[styles.searchInput, { color: theme.text }]}
        />
      </View>
      <View style={styles.filters}>
        {filters.map((item) => (
          <Pressable
            key={item}
            onPress={() => setFilter(item)}
            style={[styles.filter, { backgroundColor: filter === item ? theme.primary : theme.surface, borderColor: theme.border }]}
          >
            <Text style={[styles.filterText, { color: filter === item ? "#fff" : theme.text }]}>{item === "all" ? "Semua" : item}</Text>
          </Pressable>
        ))}
      </View>
      {loading ? <ActivityIndicator color={theme.primary} /> : visible.length ? (
        <>
          <MascotBubble expression={expense > income && income > 0 ? "worried" : "neutral"} message={expense > income && income > 0 ? "Pengeluaran di filter ini lebih besar dari pemasukan. Coba cek transaksi besar." : "Aku susun transaksi terbaru supaya gampang dicek."} />
          {visible.map((tx) => (
            <TransactionItem key={tx.id} transaction={tx} wallet={wallets.find((wallet) => wallet.id === tx.wallet_id)} category={categories.find((category) => category.id === tx.category_id)} />
          ))}
        </>
      ) : (
        <EmptyState title="Belum ada transaksi" description="Catat pemasukan, pengeluaran, atau transfer wallet." cta="Tambah transaksi" onPress={() => router.push("/(tabs)/add")} icon="ReceiptText" />
      )}
    </AppContainer>
  );
}

const styles = StyleSheet.create({
  summary: { alignItems: "center", borderRadius: 26, flexDirection: "row", justifyContent: "space-between", padding: 18 },
  summaryLabel: { color: "rgba(255,255,255,0.55)", fontFamily: fonts.black, fontSize: 10, letterSpacing: 1, textTransform: "uppercase" },
  summaryAmount: { color: "#fff", fontFamily: fonts.black, fontSize: 30, marginTop: 2 },
  summaryRight: { alignItems: "flex-end", gap: 5 },
  summaryMini: { color: "#D1FAE5", fontFamily: fonts.extrabold, fontSize: 12 },
  search: { alignItems: "center", borderRadius: 18, borderWidth: 1, flexDirection: "row", gap: 10, paddingHorizontal: 14 },
  searchInput: { flex: 1, fontFamily: fonts.semibold, fontSize: 15, minHeight: 50 },
  filters: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  filter: { borderRadius: 999, borderWidth: 1, paddingHorizontal: 13, paddingVertical: 9 },
  filterText: { fontFamily: fonts.black, fontSize: 12, textTransform: "capitalize" },
});
