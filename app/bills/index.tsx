import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { Plus, X } from "lucide-react-native";
import { BillCard } from "../../src/components/bills/BillCard";
import { AppContainer } from "../../src/components/layout/AppContainer";
import { ScreenHeader } from "../../src/components/layout/ScreenHeader";
import { EmptyState } from "../../src/components/shared/EmptyState";
import { Button } from "../../src/components/ui/Button";
import { CurrencyInput } from "../../src/components/ui/CurrencyInput";
import { DateInput } from "../../src/components/ui/DateInput";
import { TextField } from "../../src/components/ui/TextField";
import { billService } from "../../src/lib/services/billService";
import { walletService } from "../../src/lib/services/walletService";
import { Bill, Wallet } from "../../src/types/finance";
import { useAuth } from "../../src/store/auth";
import { useSettings } from "../../src/store/settings";

export default function BillsScreen() {
  const { user } = useAuth();
  const { theme } = useSettings();
  const [bills, setBills] = useState<Bill[]>([]);
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [modal, setModal] = useState(false);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState(0);
  const [dueDate, setDueDate] = useState(new Date().toISOString());
  const [walletId, setWalletId] = useState<string | null>(null);
  const load = useCallback(async () => {
    if (!user) return;
    const [nextBills, nextWallets] = await Promise.all([billService.list(user.id), walletService.list(user.id)]);
    setBills(nextBills); setWallets(nextWallets); setWalletId(nextWallets[0]?.id ?? null);
  }, [user]);
  useFocusEffect(useCallback(() => { void load(); }, [load]));
  const create = async () => {
    if (!user || !name || amount <= 0) return;
    await billService.create(user.id, { name, amount, due_date: dueDate, repeat_type: "monthly", wallet_id: walletId });
    setModal(false); setName(""); setAmount(0); await load();
  };
  const pay = async (bill: Bill) => {
    if (!user) return;
    await billService.markBillAsPaid(user.id, bill.id);
    Alert.alert("Tagihan dibayar", "Transaksi expense otomatis sudah dibuat.");
    await load();
  };
  return (
    <AppContainer>
      <ScreenHeader title="Tagihan rutin" subtitle="Reminder pembayaran bulanan" back right={<Pressable onPress={() => setModal(true)} style={[styles.iconButton, { backgroundColor: theme.primary }]}><Plus color="#fff" /></Pressable>} />
      {bills.length ? bills.map((bill) => <Pressable key={bill.id} onPress={() => bill.status !== "paid" && pay(bill)}><BillCard bill={bill} /></Pressable>) : <EmptyState title="Belum ada tagihan" description="Tambahkan tagihan listrik, internet, cicilan, atau langganan." cta="Tambah tagihan" onPress={() => setModal(true)} icon="ReceiptText" />}
      <Modal visible={modal} transparent animationType="slide"><View style={styles.overlay}><View style={[styles.sheet, { backgroundColor: theme.background }]}>
        <View style={styles.sheetHeader}><Text style={[styles.sheetTitle, { color: theme.text }]}>Tagihan baru</Text><Pressable onPress={() => setModal(false)}><X color={theme.text} /></Pressable></View>
        <TextField label="Nama tagihan" value={name} onChangeText={setName} />
        <CurrencyInput label="Nominal" value={amount} onChangeValue={setAmount} />
        <DateInput label="Jatuh tempo" value={dueDate} onChange={setDueDate} />
        <View style={styles.wrap}>{wallets.map((wallet) => <Pressable key={wallet.id} onPress={() => setWalletId(wallet.id)} style={[styles.type, { backgroundColor: walletId === wallet.id ? theme.primary : theme.surface, borderColor: theme.border }]}><Text style={{ color: walletId === wallet.id ? "#fff" : theme.text, fontWeight: "800" }}>{wallet.name}</Text></Pressable>)}</View>
        <Button title="Simpan tagihan" onPress={create} />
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
