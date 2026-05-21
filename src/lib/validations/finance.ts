import { z } from "zod";

export const transactionSchema = z
  .object({
    type: z.enum(["income", "expense", "transfer"]),
    amount: z.number().positive("Nominal wajib lebih dari 0."),
    wallet_id: z.string().min(1, "Wallet wajib dipilih."),
    destination_wallet_id: z.string().optional().nullable(),
    category_id: z.string().optional().nullable(),
    date: z.string().min(1, "Tanggal wajib diisi."),
    note: z.string().optional().nullable(),
  })
  .superRefine((value, ctx) => {
    if (value.type === "transfer" && !value.destination_wallet_id) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["destination_wallet_id"], message: "Wallet tujuan wajib dipilih." });
    }
    if (value.type !== "transfer" && !value.category_id) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["category_id"], message: "Kategori wajib dipilih." });
    }
  });

export const walletSchema = z.object({
  name: z.string().min(2, "Nama wallet minimal 2 karakter."),
  type: z.enum(["cash", "bank", "ewallet", "savings", "investment", "other"]),
  balance: z.number().min(0, "Saldo tidak boleh negatif."),
});

export const goalSchema = z.object({
  name: z.string().min(2, "Nama target minimal 2 karakter."),
  target_amount: z.number().positive("Target wajib lebih dari 0."),
  deadline: z.string().optional().nullable(),
});

export const budgetSchema = z.object({
  category_id: z.string().min(1, "Kategori wajib dipilih."),
  amount: z.number().positive("Nominal budget wajib lebih dari 0."),
  month: z.number().min(1).max(12),
  year: z.number().min(2020),
});

export type TransactionFormValues = z.infer<typeof transactionSchema>;
export type WalletFormValues = z.infer<typeof walletSchema>;
export type GoalFormValues = z.infer<typeof goalSchema>;
export type BudgetFormValues = z.infer<typeof budgetSchema>;
