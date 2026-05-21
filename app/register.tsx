import { zodResolver } from "@hookform/resolvers/zod";
import { Link, router } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { Alert, StyleSheet, Text, View } from "react-native";
import { WalletCards } from "lucide-react-native";
import { AppContainer } from "../src/components/layout/AppContainer";
import { Button } from "../src/components/ui/Button";
import { TextField } from "../src/components/ui/TextField";
import { registerSchema, RegisterFormValues } from "../src/lib/validations/auth";
import { useAuth } from "../src/store/auth";
import { useSettings } from "../src/store/settings";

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
      <View style={styles.hero}>
        <View style={[styles.logo, { backgroundColor: theme.primary }]}>
          <WalletCards color="#fff" size={32} />
        </View>
        <Text style={[styles.brand, { color: theme.text }]}>Mulai dengan Finara</Text>
        <Text style={[styles.tagline, { color: theme.muted }]}>Buat akun dan wallet default akan disiapkan otomatis.</Text>
      </View>
      <View style={styles.form}>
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
  hero: { alignItems: "center", gap: 10, paddingTop: 30, paddingBottom: 20 },
  logo: { alignItems: "center", borderRadius: 26, height: 68, justifyContent: "center", width: 68 },
  brand: { fontSize: 28, fontWeight: "900", textAlign: "center" },
  tagline: { fontSize: 15, lineHeight: 22, maxWidth: 280, textAlign: "center" },
  form: { gap: 15 },
  switch: { fontSize: 14, fontWeight: "700", textAlign: "center" },
});
