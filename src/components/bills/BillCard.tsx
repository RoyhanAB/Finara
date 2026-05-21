import { StyleSheet, Text, View } from "react-native";
import { Receipt } from "lucide-react-native";
import { Bill } from "../../types/finance";
import { formatCurrency, formatDate } from "../../lib/utils/format";
import { useSettings } from "../../store/settings";

type Props = { bill: Bill };

export const BillCard = ({ bill }: Props) => {
  const { theme } = useSettings();
  const color = bill.status === "paid" ? theme.success : bill.status === "overdue" ? theme.danger : theme.accent;
  return (
    <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <View style={[styles.icon, { backgroundColor: `${color}22` }]}>
        <Receipt color={color} size={22} />
      </View>
      <View style={styles.copy}>
        <Text style={[styles.title, { color: theme.text }]}>{bill.name}</Text>
        <Text style={[styles.meta, { color: theme.muted }]}>{formatDate(bill.due_date)} · {bill.repeat_type}</Text>
      </View>
      <Text style={[styles.amount, { color }]}>{formatCurrency(bill.amount)}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: { alignItems: "center", borderRadius: 20, borderWidth: 1, flexDirection: "row", gap: 12, padding: 13 },
  icon: { alignItems: "center", borderRadius: 16, height: 44, justifyContent: "center", width: 44 },
  copy: { flex: 1, gap: 4 },
  title: { fontSize: 15, fontWeight: "900" },
  meta: { fontSize: 12, fontWeight: "600" },
  amount: { fontSize: 13, fontWeight: "900" },
});
