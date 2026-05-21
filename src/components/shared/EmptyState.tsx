import { Pressable, StyleSheet, Text, View } from "react-native";
import { Plus } from "lucide-react-native";
import { useSettings } from "../../store/settings";
import { getIcon } from "../../lib/utils/icons";

type Props = {
  icon?: string;
  title: string;
  description: string;
  cta?: string;
  onPress?: () => void;
};

export const EmptyState = ({ icon = "Inbox", title, description, cta, onPress }: Props) => {
  const { theme } = useSettings();
  const Icon = getIcon(icon);
  return (
    <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <View style={[styles.icon, { backgroundColor: theme.surfaceMuted }]}>
        <Icon color={theme.primary} size={30} />
      </View>
      <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
      <Text style={[styles.desc, { color: theme.muted }]}>{description}</Text>
      {cta && onPress ? (
        <Pressable onPress={onPress} style={[styles.cta, { backgroundColor: theme.primary }]}>
          <Plus color="#fff" size={16} />
          <Text style={styles.ctaText}>{cta}</Text>
        </Pressable>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: { alignItems: "center", borderRadius: 28, borderWidth: 1, gap: 10, padding: 24 },
  icon: { alignItems: "center", borderRadius: 22, height: 58, justifyContent: "center", width: 58 },
  title: { fontSize: 18, fontWeight: "800", textAlign: "center" },
  desc: { fontSize: 14, lineHeight: 20, textAlign: "center" },
  cta: { alignItems: "center", borderRadius: 999, flexDirection: "row", gap: 7, marginTop: 8, paddingHorizontal: 16, paddingVertical: 11 },
  ctaText: { color: "#fff", fontWeight: "800" },
});
