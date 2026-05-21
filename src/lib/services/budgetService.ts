import { isSameMonth, parseISO } from "date-fns";
import { isSupabaseConfigured, supabase } from "../supabase/client";
import { shortId } from "../utils/format";
import { Budget, BudgetUsage, Category, Transaction } from "../../types/finance";
import { readDb, updateDb } from "./localStore";
import { categoryService } from "./categoryService";
import { transactionService } from "./transactionService";

export type BudgetInput = {
  category_id: string;
  amount: number;
  month: number;
  year: number;
};

export const calculateBudgetUsage = (budget: Budget, transactions: Transaction[], category: Category | null): BudgetUsage => {
  const used = transactions
    .filter((tx) => tx.type === "expense" && tx.category_id === budget.category_id)
    .filter((tx) => {
      const date = parseISO(tx.date);
      return date.getMonth() + 1 === budget.month && date.getFullYear() === budget.year;
    })
    .reduce((sum, tx) => sum + tx.amount, 0);
  return {
    budget,
    category,
    used,
    remaining: budget.amount - used,
    percentage: budget.amount > 0 ? Math.round((used / budget.amount) * 100) : 0,
  };
};

export const budgetService = {
  async list(userId: string): Promise<Budget[]> {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.from("budgets").select("*").eq("user_id", userId).order("year", { ascending: false });
      if (error) throw error;
      return (data ?? []).map((budget) => ({ ...budget, amount: Number(budget.amount) })) as Budget[];
    }
    return (await readDb()).budgets;
  },

  async create(userId: string, input: BudgetInput) {
    const now = new Date().toISOString();
    const budget: Budget = { id: shortId(), user_id: userId, ...input, created_at: now, updated_at: now };
    if (isSupabaseConfigured) {
      const { id: _id, ...payload } = budget;
      const { data, error } = await supabase.from("budgets").insert(payload).select("*").single();
      if (error) throw error;
      return { ...data, amount: Number(data.amount) } as Budget;
    }
    await updateDb((db) => ({ ...db, budgets: [budget, ...db.budgets] }));
    return budget;
  },

  async update(id: string, input: Partial<BudgetInput>) {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.from("budgets").update({ ...input, updated_at: new Date().toISOString() }).eq("id", id).select("*").single();
      if (error) throw error;
      return { ...data, amount: Number(data.amount) } as Budget;
    }
    let updated: Budget | undefined;
    await updateDb((db) => ({
      ...db,
      budgets: db.budgets.map((budget) => {
        if (budget.id !== id) return budget;
        updated = { ...budget, ...input, updated_at: new Date().toISOString() };
        return updated;
      }),
    }));
    if (!updated) throw new Error("Budget tidak ditemukan.");
    return updated;
  },

  async remove(id: string) {
    if (isSupabaseConfigured) {
      const { error } = await supabase.from("budgets").delete().eq("id", id);
      if (error) throw error;
      return;
    }
    await updateDb((db) => ({ ...db, budgets: db.budgets.filter((budget) => budget.id !== id) }));
  },

  async usage(userId: string, date = new Date()) {
    const [budgets, transactions, categories] = await Promise.all([
      this.list(userId),
      transactionService.list(userId),
      categoryService.list(userId),
    ]);
    return budgets
      .filter((budget) => isSameMonth(new Date(budget.year, budget.month - 1, 1), date))
      .map((budget) => calculateBudgetUsage(budget, transactions, categories.find((category) => category.id === budget.category_id) ?? null));
  },
};
