import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { Plus, X } from "lucide-react-native";
import { AppContainer } from "../../src/components/layout/AppContainer";
import { ScreenHeader } from "../../src/components/layout/ScreenHeader";
import { EmptyState } from "../../src/components/shared/EmptyState";
import { Button } from "../../src/components/ui/Button";
import { CurrencyInput } from "../../src/components/ui/CurrencyInput";
import { TextField } from "../../src/components/ui/TextField";
import { WalletCard } from "../../src/components/wallets/WalletCard";
import { walletService } from "../../src/lib/services/walletService";
import { Wallet, WalletType } from "../../src/types/finance";
import { useAuth } from "../../src/store/auth";
import { useSettings } from "../../src/store/settings";

const walletTypes: WalletType[] = ["cash", "bank", "ewallet", "savings", "investment", "other"];

export default function WalletsScreen() {
  const { user } = useAuth();
  const { theme } = useSettings();
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [modal, setModal] = useState(false);
  const [name, setName] = useState("");
  const [type, setType] = useState<WalletType>("cash");
  const [balance, setBalance] = useState(0);

  const load = useCallback(async () => {
    if (user) setWallets(await walletService.list(user.id));
  }, [user]);
  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const create = async () => {
    if (!user || !name) return;
    await walletService.create(user.id, { name, type, balance });
    setName("");
    setBalance(0);
    setModal(false);
    await load();
  };

  const remove = (id: string) => {
    Alert.alert("Hapus wallet?", "Wallet yang terhapus tidak bisa dikembalikan.", [
      { text: "Batal", style: "cancel" },
      { text: "Hapus", style: "destructive", onPress: async () => { await walletService.remove(id); await load(); } },
    ]);
  };

  return (
    <AppContainer>
      <ScreenHeader title="Wallet" subtitle="Dompet dan rekening" back right={<Pressable onPress={() => setModal(true)} style={[styles.iconButton, { backgroundColor: theme.primary }]}><Plus color="#fff" size={22} /></Pressable>} />
      {wallets.length ? wallets.map((wallet) => (
        <Pressable key={wallet.id} onLongPress={() => remove(wallet.id)}>
          <WalletCard wallet={wallet} onPress={() => router.push(`/wallets/${wallet.id}`)} />
        </Pressable>
      )) : <EmptyState title="Belum ada wallet" description="Tambahkan Cash, Bank, atau E-Wallet untuk mulai mencatat saldo." cta="Tambah wallet" onPress={() => setModal(true)} icon="WalletCards" />}
      <Modal visible={modal} animationType="slide" transparent>
        <View style={styles.overlay}>
          <View style={[styles.sheet, { backgroundColor: theme.background }]}>
            <View style={styles.sheetHeader}><Text style={[styles.sheetTitle, { color: theme.text }]}>Wallet baru</Text><Pressable onPress={() => setModal(false)}><X color={theme.text} /></Pressable></View>
            <TextField label="Nama wallet" value={name} onChangeText={setName} placeholder="Mandiri, DANA, Cash" />
            <CurrencyInput label="Saldo awal" value={balance} onChangeValue={setBalance} />
            <View style={styles.types}>{walletTypes.map((item) => <Pressable key={item} onPress={() => setType(item)} style={[styles.type, { backgroundColor: type === item ? theme.primary : theme.surface, borderColor: theme.border }]}><Text style={{ color: type === item ? "#fff" : theme.text, fontWeight: "800" }}>{item}</Text></Pressable>)}</View>
            <Button title="Simpan wallet" onPress={create} />
          </View>
        </View>
      </Modal>
    </AppContainer>
  );
}

const styles = StyleSheet.create({
  iconButton: { alignItems: "center", borderRadius: 17, height: 44, justifyContent: "center", width: 44 },
  overlay: { backgroundColor: "rgba(0,0,0,0.35)", flex: 1, justifyContent: "flex-end" },
  sheet: { borderTopLeftRadius: 30, borderTopRightRadius: 30, gap: 15, padding: 20, paddingBottom: 34 },
  sheetHeader: { alignItems: "center", flexDirection: "row", justifyContent: "space-between" },
  sheetTitle: { fontSize: 20, fontWeight: "900" },
  types: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  type: { borderRadius: 999, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 9 },
});
