import { StyleSheet, Text, View } from "react-native";
import { Sparkles } from "lucide-react-native";
import { useSettings } from "../../store/settings";

type Props = { text: string };

export const InsightCard = ({ text }: Props) => {
  const { theme } = useSettings();
  return (
    <View style={[styles.card, { backgroundColor: `${theme.secondary}16`, borderColor: `${theme.secondary}44` }]}>
      <Sparkles color={theme.secondary} size={18} />
      <Text style={[styles.text, { color: theme.text }]}>{text}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: { alignItems: "flex-start", borderRadius: 20, borderWidth: 1, flexDirection: "row", gap: 10, padding: 14 },
  text: { flex: 1, fontSize: 13, fontWeight: "700", lineHeight: 19 },
});
