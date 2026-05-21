import { zodResolver } from "@hookform/resolvers/zod";
import { Link, router } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { Alert, StyleSheet, Text, View } from "react-native";
import { WalletCards } from "lucide-react-native";
import { AppContainer } from "../src/components/layout/AppContainer";
import { Button } from "../src/components/ui/Button";
import { TextField } from "../src/components/ui/TextField";
import { loginSchema, LoginFormValues } from "../src/lib/validations/auth";
import { useAuth } from "../src/store/auth";
import { useSettings } from "../src/store/settings";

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
      <View style={styles.hero}>
        <View style={[styles.logo, { backgroundColor: theme.primary }]}>
          <WalletCards color="#fff" size={34} />
        </View>
        <Text style={[styles.brand, { color: theme.text }]}>Finara</Text>
        <Text style={[styles.tagline, { color: theme.muted }]}>Kelola uangmu lebih tenang, terarah, dan terukur.</Text>
      </View>
      <View style={styles.form}>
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
  hero: { alignItems: "center", gap: 10, paddingTop: 44, paddingBottom: 28 },
  logo: { alignItems: "center", borderRadius: 28, height: 74, justifyContent: "center", width: 74 },
  brand: { fontSize: 38, fontWeight: "900" },
  tagline: { fontSize: 15, lineHeight: 22, maxWidth: 280, textAlign: "center" },
  form: { gap: 15 },
  switch: { fontSize: 14, fontWeight: "700", textAlign: "center" },
});
