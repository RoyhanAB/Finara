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
import { registerSchema, RegisterFormValues } from "../src/lib/validations/auth";
import { useAuth } from "../src/store/auth";
import { useSettings } from "../src/store/settings";
import { fonts } from "../src/lib/constants/fonts";

export default function RegisterScreen() {
  const { register } = useAuth();
  const { theme } = useSettings();
  const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: "Royhan", email: "", password: "" },
  });

  const submit = async (values: RegisterFormValues) => {
    try {
      await register(values.email, values.password, values.fullName);
      router.replace("/(tabs)");
    } catch (error) {
      Alert.alert("Registrasi gagal", error instanceof Error ? error.message : "Coba lagi beberapa saat.");
    }
  };

  return (
    <AppContainer>
      <LinearGradient colors={["#FFF7DF", "#DDF8E8"]} style={styles.hero}>
        <FloatingCoins />
        <View style={[styles.logo, { backgroundColor: theme.primary }]}>
          <FinaMascot expression="happy" size={66} />
        </View>
        <Text style={[styles.brand, { color: theme.text }]}>Mulai dengan Finara</Text>
        <Text style={[styles.tagline, { color: theme.muted }]}>Buat akun dan wallet default akan disiapkan otomatis.</Text>
      </LinearGradient>
      <View style={[styles.form, { backgroundColor: theme.surface, borderColor: theme.border, shadowColor: theme.shadow }]}>
        <Controller control={control} name="fullName" render={({ field }) => (
          <TextField label="Nama" value={field.value} onChangeText={field.onChange} error={errors.fullName?.message} />
        )} />
        <Controller control={control} name="email" render={({ field }) => (
          <TextField label="Email" autoCapitalize="none" keyboardType="email-address" value={field.value} onChangeText={field.onChange} error={errors.email?.message} />
        )} />
        <Controller control={control} name="password" render={({ field }) => (
          <TextField label="Password" secureTextEntry value={field.value} onChangeText={field.onChange} error={errors.password?.message} />
        )} />
        <Button title="Daftar" loading={isSubmitting} onPress={handleSubmit(submit)} />
      </View>
      <Text style={[styles.switch, { color: theme.muted }]}>
        Sudah punya akun? <Link href="/login" style={{ color: theme.primary, fontWeight: "900" }}>Masuk</Link>
      </Text>
    </AppContainer>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: "center", borderRadius: 34, gap: 10, marginTop: 12, overflow: "hidden", paddingBottom: 24, paddingTop: 36 },
  logo: { alignItems: "center", borderRadius: 30, height: 90, justifyContent: "center", overflow: "hidden", width: 90 },
  brand: { fontFamily: fonts.display, fontSize: 34, textAlign: "center" },
  tagline: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 22, maxWidth: 280, textAlign: "center" },
  form: { borderRadius: 28, borderWidth: 1, elevation: 4, gap: 15, padding: 16, shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.08, shadowRadius: 22 },
  switch: { fontFamily: fonts.bold, fontSize: 14, textAlign: "center" },
});
