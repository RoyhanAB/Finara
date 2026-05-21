import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { Plus, X } from "lucide-react-native";
import { DebtCard } from "../../src/components/debts/DebtCard";
import { AppContainer } from "../../src/components/layout/AppContainer";
import { ScreenHeader } from "../../src/components/layout/ScreenHeader";
import { EmptyState } from "../../src/components/shared/EmptyState";
import { Button } from "../../src/components/ui/Button";
import { CurrencyInput } from "../../src/components/ui/CurrencyInput";
import { DateInput } from "../../src/components/ui/DateInput";
import { TextField } from "../../src/components/ui/TextField";
import { debtService } from "../../src/lib/services/debtService";
import { Debt, DebtType } from "../../src/types/finance";
import { useAuth } from "../../src/store/auth";
import { useSettings } from "../../src/store/settings";

export default function DebtsScreen() {
  const { user } = useAuth();
  const { theme } = useSettings();
  const [debts, setDebts] = useState<Debt[]>([]);
  const [modal, setModal] = useState(false);
  const [person, setPerson] = useState("");
  const [type, setType] = useState<DebtType>("debt");
  const [amount, setAmount] = useState(0);
  const [dueDate, setDueDate] = useState(new Date().toISOString());
  const load = useCallback(async () => { if (user) setDebts(await debtService.list(user.id)); }, [user]);
  useFocusEffect(useCallback(() => { void load(); }, [load]));
  const create = async () => {
    if (!user || !person || amount <= 0) return;
    await debtService.create(user.id, { person_name: person, type, amount, due_date: dueDate });
    setModal(false); setPerson(""); setAmount(0); await load();
  };
  return (
    <AppContainer>
      <ScreenHeader title="Hutang & Piutang" subtitle="Pantau kewajiban dan uang yang dipinjam" back right={<Pressable onPress={() => setModal(true)} style={[styles.iconButton, { backgroundColor: theme.primary }]}><Plus color="#fff" /></Pressable>} />
      {debts.length ? debts.map((debt) => <DebtCard key={debt.id} debt={debt} />) : <EmptyState title="Belum ada hutang/piutang" description="Catat pinjaman dan jatuh temponya agar tidak terlewat." cta="Tambah data" onPress={() => setModal(true)} icon="HandCoins" />}
      <Modal visible={modal} transparent animationType="slide"><View style={styles.overlay}><View style={[styles.sheet, { backgroundColor: theme.background }]}>
        <View style={styles.sheetHeader}><Text style={[styles.sheetTitle, { color: theme.text }]}>Data baru</Text><Pressable onPress={() => setModal(false)}><X color={theme.text} /></Pressable></View>
        <View style={styles.wrap}>{(["debt", "receivable"] as const).map((item) => <Pressable key={item} onPress={() => setType(item)} style={[styles.type, { backgroundColor: type === item ? theme.primary : theme.surface, borderColor: theme.border }]}><Text style={{ color: type === item ? "#fff" : theme.text, fontWeight: "900" }}>{item === "debt" ? "Hutang" : "Piutang"}</Text></Pressable>)}</View>
        <TextField label="Nama orang" value={person} onChangeText={setPerson} />
        <CurrencyInput label="Nominal" value={amount} onChangeValue={setAmount} />
        <DateInput label="Jatuh tempo" value={dueDate} onChange={setDueDate} />
        <Button title="Simpan" onPress={create} />
      </View></View></Modal>
    </AppContainer>
  );
}

const styles = StyleSheet.create({
  iconButton: { alignItems: "center", borderRadius: 17, height: 44, justifyContent: "center", width: 44 },
  overlay: { backgroundColor: "rgba(0,0,0,0.35)", flex: 1, justifyContent: "flex-end" },
  sheet: { borderTopLeftRadius: 30, borderTopRightRadius: 30, gap: 15, padding: 20, paddingBottom: 34 },
  sheetHeader: { alignItems: "center", flexDirection: "row", justifyContent: "space-between" },
  sheetTitle: { fontSize: 20, fontWeight: "900" },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 9 },
  type: { borderRadius: 999, borderWidth: 1, paddingHorizontal: 13, paddingVertical: 9 },
});
