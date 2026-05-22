import { Pressable, StyleSheet, Text, View } from "react-native";
import { ArrowDownLeft, ArrowRightLeft, ArrowUpRight } from "lucide-react-native";
import { Category, Transaction, Wallet } from "../../types/finance";
import { formatDate, maskCurrencyIfPrivate } from "../../lib/utils/format";
import { useSettings } from "../../store/settings";
import { fonts } from "../../lib/constants/fonts";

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
      <Text style={[styles.amount, { color: transaction.type === "expense" ? theme.text : color }]} numberOfLines={1}>{sign}{maskCurrencyIfPrivate(transaction.amount, privacyMode)}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  item: { alignItems: "center", borderRadius: 18, borderWidth: 1, flexDirection: "row", gap: 12, paddingVertical: 12, paddingHorizontal: 13 },
  icon: { alignItems: "center", borderRadius: 14, height: 40, justifyContent: "center", width: 40 },
  middle: { flex: 1, gap: 4 },
  title: { fontFamily: fonts.extrabold, fontSize: 14 },
  meta: { fontFamily: fonts.semibold, fontSize: 12 },
  amount: { fontFamily: fonts.black, fontSize: 13, maxWidth: 126, textAlign: "right" },
});
