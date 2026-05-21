import { differenceInCalendarMonths, isBefore, parseISO } from "date-fns";
import { isSupabaseConfigured, supabase } from "../supabase/client";
import { calculatePercentage, shortId } from "../utils/format";
import { SavingTransaction, SavingsGoal } from "../../types/finance";
import { readDb, updateDb } from "./localStore";
import { walletService } from "./walletService";

export type SavingsGoalInput = {
  name: string;
  target_amount: number;
  deadline?: string | null;
  icon?: string;
  color?: string;
};

const statusFor = (goal: Pick<SavingsGoal, "current_amount" | "target_amount" | "deadline">) => {
  if (goal.current_amount >= goal.target_amount) return "completed";
  if (!goal.deadline) return "on_track";
  const progress = calculatePercentage(goal.current_amount, goal.target_amount);
  return isBefore(parseISO(goal.deadline), new Date()) || progress < 35 ? "behind" : "on_track";
};

export const estimateMonthlySaving = (goal: SavingsGoal) => {
  const remaining = Math.max(goal.target_amount - goal.current_amount, 0);
  if (!goal.deadline) return remaining;
  const months = Math.max(1, differenceInCalendarMonths(parseISO(goal.deadline), new Date()) + 1);
  return Math.ceil(remaining / months);
};

export const savingsService = {
  async list(userId: string): Promise<SavingsGoal[]> {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.from("savings_goals").select("*").eq("user_id", userId).order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []).map((goal) => ({
        ...goal,
        target_amount: Number(goal.target_amount),
        current_amount: Number(goal.current_amount),
      })) as SavingsGoal[];
    }
    return (await readDb()).savingsGoals;
  },

  async create(userId: string, input: SavingsGoalInput) {
    const now = new Date().toISOString();
    const goal: SavingsGoal = {
      id: shortId(),
      user_id: userId,
      name: input.name,
      target_amount: input.target_amount,
      current_amount: 0,
      deadline: input.deadline ?? null,
      icon: input.icon ?? "PiggyBank",
      color: input.color ?? "#10B981",
      status: "on_track",
      created_at: now,
      updated_at: now,
    };
    if (isSupabaseConfigured) {
      const { id: _id, ...payload } = goal;
      const { data, error } = await supabase.from("savings_goals").insert(payload).select("*").single();
      if (error) throw error;
      return data as SavingsGoal;
    }
    await updateDb((db) => ({ ...db, savingsGoals: [goal, ...db.savingsGoals] }));
    return goal;
  },

  async depositToSavingGoal(userId: string, goalId: string, walletId: string, amount: number, note?: string) {
    return this.move(userId, goalId, walletId, amount, "deposit", note);
  },

  async withdrawFromSavingGoal(userId: string, goalId: string, walletId: string, amount: number, note?: string) {
    return this.move(userId, goalId, walletId, amount, "withdraw", note);
  },

  async move(userId: string, goalId: string, walletId: string, amount: number, type: "deposit" | "withdraw", note?: string) {
    const now = new Date().toISOString();
    const tx: SavingTransaction = { id: shortId(), user_id: userId, goal_id: goalId, wallet_id: walletId, type, amount, date: now, note: note ?? null, created_at: now };
    const delta = type === "deposit" ? amount : -amount;
    if (isSupabaseConfigured) {
      const goals = await this.list(userId);
      const goal = goals.find((item) => item.id === goalId);
      if (!goal) throw new Error("Target tabungan tidak ditemukan.");
      await walletService.adjustBalance(walletId, type === "deposit" ? -amount : amount);
      const nextAmount = Math.max(0, goal.current_amount + delta);
      const { error: goalError } = await supabase
        .from("savings_goals")
        .update({ current_amount: nextAmount, status: statusFor({ ...goal, current_amount: nextAmount }), updated_at: now })
        .eq("id", goalId);
      if (goalError) throw goalError;
      const { id: _id, ...payload } = tx;
      const { error } = await supabase.from("saving_transactions").insert(payload);
      if (error) throw error;
      return tx;
    }
    await updateDb((db) => ({
      ...db,
      wallets: db.wallets.map((wallet) => (wallet.id === walletId ? { ...wallet, balance: wallet.balance + (type === "deposit" ? -amount : amount) } : wallet)),
      savingsGoals: db.savingsGoals.map((goal) => {
        if (goal.id !== goalId) return goal;
        const nextAmount = Math.max(0, goal.current_amount + delta);
        return { ...goal, current_amount: nextAmount, status: statusFor({ ...goal, current_amount: nextAmount }), updated_at: now };
      }),
      savingTransactions: [tx, ...db.savingTransactions],
    }));
    return tx;
  },
};
