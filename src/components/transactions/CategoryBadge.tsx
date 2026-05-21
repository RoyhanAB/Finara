import { StyleSheet, Text, View } from "react-native";
import { Category } from "../../types/finance";
import { getIcon } from "../../lib/utils/icons";

type Props = {
  category?: Category | null;
  label?: string;
};

export const CategoryBadge = ({ category, label }: Props) => {
  const Icon = getIcon(category?.icon);
  const color = category?.color ?? "#71717A";
  return (
    <View style={[styles.badge, { backgroundColor: `${color}22` }]}>
      <Icon color={color} size={14} />
      <Text style={[styles.text, { color }]}>{category?.name ?? label ?? "Transfer"}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: { alignItems: "center", alignSelf: "flex-start", borderRadius: 999, flexDirection: "row", gap: 6, paddingHorizontal: 10, paddingVertical: 6 },
  text: { fontSize: 12, fontWeight: "800" },
});
