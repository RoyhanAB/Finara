import { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ChevronLeft } from "lucide-react-native";
import { router } from "expo-router";
import { useSettings } from "../../store/settings";
import { fonts } from "../../lib/constants/fonts";

type Props = {
  title: string;
  subtitle?: string;
  right?: ReactNode;
  back?: boolean;
};

export const ScreenHeader = ({ title, subtitle, right, back = false }: Props) => {
  const { theme } = useSettings();
  return (
    <View style={styles.row}>
      <View style={styles.left}>
        {back ? (
          <Pressable onPress={() => router.back()} style={[styles.back, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <ChevronLeft color={theme.text} size={22} />
          </Pressable>
        ) : null}
        <View>
          <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
          {subtitle ? <Text style={[styles.subtitle, { color: theme.muted }]}>{subtitle}</Text> : null}
        </View>
      </View>
      {right}
    </View>
  );
};

const styles = StyleSheet.create({
  row: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", gap: 12 },
  left: { alignItems: "center", flexDirection: "row", gap: 12, flex: 1 },
  back: { alignItems: "center", borderRadius: 16, borderWidth: 1, height: 42, justifyContent: "center", width: 42 },
  title: { fontFamily: fonts.display, fontSize: 30 },
  subtitle: { fontFamily: fonts.semibold, fontSize: 13, marginTop: 3 },
});
