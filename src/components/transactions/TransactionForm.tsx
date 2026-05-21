import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Category, TransactionInput, Wallet } from "../../types/finance";
import { transactionSchema, TransactionFormValues } from "../../lib/validations/finance";
import { useSettings } from "../../store/settings";
import { Button } from "../ui/Button";
import { CurrencyInput } from "../ui/CurrencyInput";
import { DateInput } from "../ui/DateInput";
import { TextField } from "../ui/TextField";

type Props = {
  wallets: Wallet[];
  categories: Category[];
  defaultValues?: Partial<TransactionFormValues>;
  loading?: boolean;
  onSubmit: (values: TransactionInput) => Promise<void> | void;
};

const typeLabels = {
  income: "Pemasukan",
  expense: "Pengeluaran",
  transfer: "Transfer",
};

export const TransactionForm = ({ wallets, categories, defaultValues, loading, onSubmit }: Props) => {
  const { theme } = useSettings();
  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      type: defaultValues?.type ?? "expense",
      amount: defaultValues?.amount ?? 0,
      wallet_id: defaultValues?.wallet_id ?? wallets[0]?.id ?? "",
      destination_wallet_id: defaultValues?.destination_wallet_id ?? null,
      category_id: defaultValues?.category_id ?? categories.find((category) => category.type === "expense")?.id ?? null,
      date: defaultValues?.date ?? new Date().toISOString(),
      note: defaultValues?.note ?? "",
    },
  });
  const type = watch("type");
  const activeCategories = categories.filter((category) => category.type === type);

  const chooseType = (nextType: TransactionFormValues["type"]) => {
    setValue("type", nextType);
    setValue("category_id", nextType === "transfer" ? null : categories.find((category) => category.type === nextType)?.id ?? null);
  };

  return (
    <View style={styles.wrap}>
      <View style={[styles.segment, { backgroundColor: theme.surfaceMuted }]}>
        {(["expense", "income", "transfer"] as const).map((item) => (
          <Pressable
            key={item}
            onPress={() => chooseType(item)}
            style={[styles.segmentItem, type === item && { backgroundColor: theme.surface }]}
          >
            <Text style={[styles.segmentText, { color: type === item ? theme.primary : theme.muted }]}>{typeLabels[item]}</Text>
          </Pressable>
        ))}
      </View>

      <Controller control={control} name="amount" render={({ field }) => (
        <CurrencyInput label="Nominal" value={field.value} onChangeValue={field.onChange} error={errors.amount?.message} />
      )} />

      <Text style={[styles.label, { color: theme.muted }]}>Wallet asal</Text>
      <Controller control={control} name="wallet_id" render={({ field }) => (
        <View style={styles.grid}>
          {wallets.map((wallet) => (
            <Pressable
              key={wallet.id}
              onPress={() => field.onChange(wallet.id)}
              style={[styles.chip, { borderColor: field.value === wallet.id ? theme.primary : theme.border, backgroundColor: theme.surface }]}
            >
              <Text style={[styles.chipText, { color: field.value === wallet.id ? theme.primary : theme.text }]}>{wallet.name}</Text>
            </Pressable>
          ))}
        </View>
      )} />
      {errors.wallet_id ? <Text style={[styles.error, { color: theme.danger }]}>{errors.wallet_id.message}</Text> : null}

      {type === "transfer" ? (
        <>
          <Text style={[styles.label, { color: theme.muted }]}>Wallet tujuan</Text>
          <Controller control={control} name="destination_wallet_id" render={({ field }) => (
            <View style={styles.grid}>
              {wallets.map((wallet) => (
                <Pressable
                  key={wallet.id}
                  onPress={() => field.onChange(wallet.id)}
                  style={[styles.chip, { borderColor: field.value === wallet.id ? theme.secondary : theme.border, backgroundColor: theme.surface }]}
                >
                  <Text style={[styles.chipText, { color: field.value === wallet.id ? theme.secondary : theme.text }]}>{wallet.name}</Text>
                </Pressable>
              ))}
            </View>
          )} />
          {errors.destination_wallet_id ? <Text style={[styles.error, { color: theme.danger }]}>{errors.destination_wallet_id.message}</Text> : null}
        </>
      ) : (
        <>
          <Text style={[styles.label, { color: theme.muted }]}>Kategori</Text>
          <Controller control={control} name="category_id" render={({ field }) => (
            <View style={styles.grid}>
              {activeCategories.map((category) => (
                <Pressable
                  key={category.id}
                  onPress={() => field.onChange(category.id)}
                  style={[styles.chip, { borderColor: field.value === category.id ? category.color : theme.border, backgroundColor: theme.surface }]}
                >
                  <Text style={[styles.chipText, { color: field.value === category.id ? category.color : theme.text }]}>{category.name}</Text>
                </Pressable>
              ))}
            </View>
          )} />
          {errors.category_id ? <Text style={[styles.error, { color: theme.danger }]}>{errors.category_id.message}</Text> : null}
        </>
      )}

      <Controller control={control} name="date" render={({ field }) => (
        <DateInput label="Tanggal" value={field.value} onChange={field.onChange} />
      )} />
      <Controller control={control} name="note" render={({ field }) => (
        <TextField label="Catatan" value={field.value ?? ""} onChangeText={field.onChange} placeholder="Contoh: makan siang, gaji Mei" />
      )} />
      <Button title="Simpan transaksi" loading={loading} onPress={handleSubmit((values) => onSubmit(values))} />
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { gap: 15 },
  segment: { borderRadius: 18, flexDirection: "row", padding: 4 },
  segmentItem: { alignItems: "center", borderRadius: 15, flex: 1, paddingVertical: 12 },
  segmentText: { fontSize: 13, fontWeight: "900" },
  label: { fontSize: 13, fontWeight: "800" },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 9 },
  chip: { borderRadius: 999, borderWidth: 1, paddingHorizontal: 13, paddingVertical: 10 },
  chipText: { fontSize: 13, fontWeight: "800" },
  error: { fontSize: 12, fontWeight: "700" },
});
