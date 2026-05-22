import { StyleSheet, Text, View } from "react-native";
import { ShieldCheck } from "lucide-react-native";
import { HealthScore } from "../../types/finance";
import { useSettings } from "../../store/settings";
import { fonts } from "../../lib/constants/fonts";
import { AnimatedProgressBar } from "../shared/AnimatedProgressBar";

type Props = { health: HealthScore };

export const FinancialHealthScoreCard = ({ health }: Props) => {
  const { theme } = useSettings();
  const color = health.score >= 80 ? theme.success : health.score >= 60 ? theme.accent : theme.danger;
  return (
    <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <View style={styles.copy}>
        <View style={styles.row}>
          <View style={[styles.icon, { backgroundColor: `${color}22` }]}>
            <ShieldCheck color={color} size={18} />
          </View>
          <View style={styles.titleWrap}>
            <Text style={[styles.title, { color: theme.text }]}>Financial Health</Text>
            <Text style={[styles.desc, { color: theme.muted }]}>{health.description}</Text>
          </View>
          <View style={[styles.scorePill, { backgroundColor: `${color}18` }]}>
            <Text style={[styles.score, { color }]}>{health.score}</Text>
          </View>
        </View>
        <AnimatedProgressBar percentage={health.score} color={color} trackColor={theme.surfaceMuted} height={9} />
        <Text style={[styles.label, { color }]}>{health.label}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: { borderRadius: 24, borderWidth: 1, elevation: 3, padding: 15, shadowColor: "#163527", shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.06, shadowRadius: 18 },
  copy: { gap: 12 },
  row: { alignItems: "center", flexDirection: "row", gap: 10 },
  icon: { alignItems: "center", borderRadius: 16, height: 42, justifyContent: "center", width: 42 },
  titleWrap: { flex: 1, gap: 2 },
  title: { fontFamily: fonts.black, fontSize: 15 },
  label: { fontFamily: fonts.black, fontSize: 18 },
  desc: { fontFamily: fonts.semibold, fontSize: 12, lineHeight: 17 },
  scorePill: { alignItems: "center", borderRadius: 18, minWidth: 54, paddingHorizontal: 10, paddingVertical: 8 },
  score: { fontFamily: fonts.black, fontSize: 20 },
});
