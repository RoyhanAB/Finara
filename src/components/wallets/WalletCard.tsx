import { Pressable, StyleSheet, Text, View } from "react-native";
import { Wallet } from "../../types/finance";
import { getIcon } from "../../lib/utils/icons";
import { maskCurrencyIfPrivate } from "../../lib/utils/format";
import { useSettings } from "../../store/settings";
import { fonts } from "../../lib/constants/fonts";

type Props = {
  wallet: Wallet;
  onPress?: () => void;
};

export const WalletCard = ({ wallet, onPress }: Props) => {
  const { theme, privacyMode } = useSettings();
  const Icon = getIcon(wallet.icon);
  return (
    <Pressable onPress={onPress} style={[styles.card, { backgroundColor: wallet.color }]}>
      <View style={styles.row}>
        <View style={styles.icon}>
          <Icon color={wallet.color} size={22} />
        </View>
        <Text style={styles.type}>{wallet.type.toUpperCase()}</Text>
      </View>
      <Text style={styles.name}>{wallet.name}</Text>
      <Text style={styles.balance}>{maskCurrencyIfPrivate(wallet.balance, privacyMode)}</Text>
      <Text style={[styles.caption, { color: theme.mode === "dark" ? "#ECFDF5" : "#DCFCE7" }]}>Saldo tersedia</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: { borderRadius: 28, gap: 10, minHeight: 162, padding: 18 },
  row: { alignItems: "center", flexDirection: "row", justifyContent: "space-between" },
  icon: { alignItems: "center", backgroundColor: "#fff", borderRadius: 17, height: 42, justifyContent: "center", width: 42 },
  type: { color: "#ECFDF5", fontFamily: fonts.black, fontSize: 11 },
  name: { color: "#fff", fontFamily: fonts.black, fontSize: 18, marginTop: 4 },
  balance: { color: "#fff", fontFamily: fonts.black, fontSize: 24 },
  caption: { fontFamily: fonts.bold, fontSize: 12 },
});
