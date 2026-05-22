import { Animated, Pressable, StyleSheet } from "react-native";
import { Plus } from "lucide-react-native";
import { router } from "expo-router";
import { useSettings } from "../../store/settings";
import { useEffect, useRef } from "react";
import { lightTap } from "../../lib/utils/haptics";

export const FloatingAddButton = () => {
  const { theme } = useSettings();
  const pulse = useRef(new Animated.Value(1)).current;
  const press = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.08, duration: 900, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 900, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);
  return (
    <Pressable
      onPress={() => {
        lightTap();
        router.push("/(tabs)/add");
      }}
      onPressIn={() => Animated.spring(press, { toValue: 0.92, useNativeDriver: true }).start()}
      onPressOut={() => Animated.spring(press, { toValue: 1, useNativeDriver: true }).start()}
      style={styles.wrapper}
    >
      <Animated.View style={[styles.button, { backgroundColor: theme.primary, transform: [{ scale: Animated.multiply(pulse, press) }] }]}>
        <Plus color="#fff" size={30} strokeWidth={3} />
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  wrapper: { bottom: 26, position: "absolute", right: 22 },
  button: {
    alignItems: "center",
    borderRadius: 999,
    elevation: 8,
    height: 62,
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.22,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    width: 62,
  },
});
