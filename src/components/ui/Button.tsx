import { ActivityIndicator, Animated, Pressable, StyleSheet, Text } from "react-native";
import { useRef } from "react";
import { useSettings } from "../../store/settings";
import { fonts } from "../../lib/constants/fonts";
import { lightTap } from "../../lib/utils/haptics";

type Props = {
  title: string;
  onPress: () => void;
  loading?: boolean;
  variant?: "primary" | "secondary" | "ghost" | "danger";
};

export const Button = ({ title, onPress, loading = false, variant = "primary" }: Props) => {
  const { theme } = useSettings();
  const scale = useRef(new Animated.Value(1)).current;
  const background =
    variant === "primary" ? theme.primary : variant === "secondary" ? theme.secondary : variant === "danger" ? theme.danger : "transparent";
  return (
    <Pressable
      disabled={loading}
      onPress={() => {
        lightTap();
        onPress();
      }}
      onPressIn={() => Animated.spring(scale, { toValue: 0.97, useNativeDriver: true }).start()}
      onPressOut={() => Animated.spring(scale, { toValue: 1, friction: 4, useNativeDriver: true }).start()}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: background, opacity: pressed || loading ? 0.75 : 1, borderColor: theme.border },
        variant === "ghost" && styles.ghost,
      ]}
    >
      <Animated.View style={{ transform: [{ scale }] }}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={[styles.text, { color: variant === "ghost" ? theme.text : "#fff" }]}>{title}</Text>}
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: { alignItems: "center", borderRadius: 18, minHeight: 52, justifyContent: "center", paddingHorizontal: 18 },
  ghost: { borderWidth: 1 },
  text: { fontFamily: fonts.black, fontSize: 15 },
});
