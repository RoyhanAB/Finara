import { Pressable, StyleSheet, Text, View } from "react-native";
import { Plus } from "lucide-react-native";
import { useSettings } from "../../store/settings";
import { FinaMascot } from "./FinaMascot";
import { AnimatedCard } from "./AnimatedCard";
import { fonts } from "../../lib/constants/fonts";

type Props = {
  icon?: string;
  title: string;
  description: string;
  cta?: string;
  onPress?: () => void;
};

export const EmptyState = ({ icon = "Inbox", title, description, cta, onPress }: Props) => {
  const { theme } = useSettings();
  return (
    <AnimatedCard style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <View style={[styles.mascotWrap, { backgroundColor: theme.secondary }]}>
        <FinaMascot expression={icon === "CalendarDays" || icon === "Settings" ? "sleepy" : "empty"} size={98} />
      </View>
      <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
      <Text style={[styles.desc, { color: theme.muted }]}>{description}</Text>
      {cta && onPress ? (
        <Pressable onPress={onPress} style={[styles.cta, { backgroundColor: theme.primary }]}>
          <Plus color="#fff" size={16} />
          <Text style={styles.ctaText}>{cta}</Text>
        </Pressable>
      ) : null}
    </AnimatedCard>
  );
};

const styles = StyleSheet.create({
  card: { alignItems: "center", borderRadius: 26, borderWidth: 1, gap: 10, padding: 24 },
  mascotWrap: { alignItems: "center", borderRadius: 24, height: 116, justifyContent: "center", marginBottom: 2, width: 132 },
  title: { fontFamily: fonts.black, fontSize: 18, textAlign: "center" },
  desc: { fontFamily: fonts.semibold, fontSize: 14, lineHeight: 20, textAlign: "center" },
  cta: { alignItems: "center", borderRadius: 999, elevation: 5, flexDirection: "row", gap: 7, marginTop: 8, paddingHorizontal: 16, paddingVertical: 11 },
  ctaText: { color: "#fff", fontFamily: fonts.black },
});
