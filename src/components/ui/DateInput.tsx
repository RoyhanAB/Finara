import DateTimePicker from "@react-native-community/datetimepicker";
import { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { Calendar } from "lucide-react-native";
import { formatDate } from "../../lib/utils/format";
import { useSettings } from "../../store/settings";
import { fonts } from "../../lib/constants/fonts";

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
};

export const DateInput = ({ label, value, onChange }: Props) => {
  const { theme } = useSettings();
  const [show, setShow] = useState(false);
  const date = value ? new Date(value) : new Date();
  return (
    <View style={styles.wrap}>
      <Text style={[styles.label, { color: theme.muted }]}>{label}</Text>
      <Pressable onPress={() => setShow(true)} style={[styles.input, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Calendar color={theme.primary} size={18} />
        <Text style={[styles.value, { color: theme.text }]}>{formatDate(date)}</Text>
      </Pressable>
      {show ? (
        <DateTimePicker
          value={date}
          mode="date"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={(_, selectedDate) => {
            setShow(Platform.OS === "ios");
            if (selectedDate) onChange(selectedDate.toISOString());
          }}
        />
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { gap: 7 },
  label: { fontFamily: fonts.extrabold, fontSize: 13 },
  input: { alignItems: "center", borderRadius: 18, borderWidth: 1, flexDirection: "row", gap: 10, minHeight: 52, paddingHorizontal: 16 },
  value: { fontFamily: fonts.bold, fontSize: 16 },
});
