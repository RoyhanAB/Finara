import { zodResolver } from "@hookform/resolvers/zod";
import { Link, router } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { Alert, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { AppContainer } from "../src/components/layout/AppContainer";
import { FinaMascot } from "../src/components/shared/FinaMascot";
import { FloatingCoins } from "../src/components/shared/FloatingCoins";
import { Button } from "../src/components/ui/Button";
import { TextField } from "../src/components/ui/TextField";
import { loginSchema, LoginFormValues } from "../src/lib/validations/auth";
import { useAuth } from "../src/store/auth";
import { useSettings } from "../src/store/settings";
import { fonts } from "../src/lib/constants/fonts";

export default function LoginScreen() {
  const { login } = useAuth();
  const { theme } = useSettings();
  const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "demo@finara.app", password: "password" },
  });

  const submit = async (values: LoginFormValues) => {
    try {
      await login(values.email, values.password);
      router.replace("/(tabs)");
    } catch (error) {
      Alert.alert("Login gagal", error instanceof Error ? error.message : "Coba lagi beberapa saat.");
    }
  };

  return (
    <AppContainer>
      <LinearGradient colors={["#FFF7DF", "#DDF8E8"]} style={styles.hero}>
        <FloatingCoins />
        <View style={[styles.logo, { backgroundColor: theme.primary }]}>
          <FinaMascot expression="neutral" size={70} />
        </View>
        <Text style={[styles.brand, { color: theme.text }]}>Finara</Text>
        <Text style={[styles.tagline, { color: theme.muted }]}>Kelola uangmu lebih tenang, terarah, dan terukur.</Text>
      </LinearGradient>
      <View style={[styles.form, { backgroundColor: theme.surface, borderColor: theme.border, shadowColor: theme.shadow }]}>
        <Controller control={control} name="email" render={({ field }) => (
          <TextField label="Email" autoCapitalize="none" keyboardType="email-address" value={field.value} onChangeText={field.onChange} error={errors.email?.message} />
        )} />
        <Controller control={control} name="password" render={({ field }) => (
          <TextField label="Password" secureTextEntry value={field.value} onChangeText={field.onChange} error={errors.password?.message} />
        )} />
        <Button title="Masuk" loading={isSubmitting} onPress={handleSubmit(submit)} />
      </View>
      <Text style={[styles.switch, { color: theme.muted }]}>
        Belum punya akun? <Link href="/register" style={{ color: theme.primary, fontWeight: "900" }}>Daftar</Link>
      </Text>
    </AppContainer>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: "center", borderRadius: 34, gap: 10, marginTop: 18, overflow: "hidden", paddingBottom: 28, paddingTop: 44 },
  logo: { alignItems: "center", borderRadius: 32, height: 96, justifyContent: "center", overflow: "hidden", width: 96 },
  brand: { fontFamily: fonts.display, fontSize: 48 },
  tagline: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 22, maxWidth: 280, textAlign: "center" },
  form: { borderRadius: 28, borderWidth: 1, elevation: 4, gap: 15, padding: 16, shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.08, shadowRadius: 22 },
  switch: { fontFamily: fonts.bold, fontSize: 14, textAlign: "center" },
});
