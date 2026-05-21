import { Pressable, StyleSheet, Text, View } from "react-native";
import { ArrowDownLeft, ArrowRightLeft, ArrowUpRight } from "lucide-react-native";
import { Category, Transaction, Wallet } from "../../types/finance";
import { formatDate, maskCurrencyIfPrivate } from "../../lib/utils/format";
import { useSettings } from "../../store/settings";

type Props = {
  transaction: Transaction;
  category?: Category | null;
  wallet?: Wallet | null;
  onPress?: () => void;
};

export const TransactionItem = ({ transaction, category, wallet, onPress }: Props) => {
  const { theme, privacyMode } = useSettings();
  const color = transaction.type === "income" ? theme.success : transaction.type === "expense" ? theme.danger : theme.secondary;
  const Icon = transaction.type === "income" ? ArrowDownLeft : transaction.type === "expense" ? ArrowUpRight : ArrowRightLeft;
  const sign = transaction.type === "income" ? "+" : transaction.type === "expense" ? "-" : "";
  return (
    <Pressable onPress={onPress} style={[styles.item, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <View style={[styles.icon, { backgroundColor: `${color}20` }]}>
        <Icon color={color} size={22} />
      </View>
      <View style={styles.middle}>
        <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>
          {transaction.note || category?.name || "Transfer wallet"}
        </Text>
        <Text style={[styles.meta, { color: theme.muted }]} numberOfLines={1}>
          {wallet?.name ?? "Wallet"} · {formatDate(transaction.date)}
        </Text>
      </View>
      <Text style={[styles.amount, { color }]} numberOfLines={1}>{sign}{maskCurrencyIfPrivate(transaction.amount, privacyMode)}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  item: { alignItems: "center", borderRadius: 20, borderWidth: 1, flexDirection: "row", gap: 12, padding: 13 },
  icon: { alignItems: "center", borderRadius: 16, height: 44, justifyContent: "center", width: 44 },
  middle: { flex: 1, gap: 4 },
  title: { fontSize: 15, fontWeight: "800" },
  meta: { fontSize: 12, fontWeight: "600" },
  amount: { fontSize: 13, fontWeight: "900", maxWidth: 126, textAlign: "right" },
});
