import { isSupabaseConfigured, supabase } from "../supabase/client";
import { shortId } from "../utils/format";
import { Debt, DebtType } from "../../types/finance";
import { readDb, updateDb } from "./localStore";

export type DebtInput = {
  person_name: string;
  type: DebtType;
  amount: number;
  due_date?: string | null;
  note?: string | null;
};

export const debtService = {
  async list(userId: string): Promise<Debt[]> {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.from("debts").select("*").eq("user_id", userId).order("due_date");
      if (error) throw error;
      return (data ?? []).map((item) => ({ ...item, amount: Number(item.amount), remaining_amount: Number(item.remaining_amount) })) as Debt[];
    }
    return (await readDb()).debts;
  },

  async create(userId: string, input: DebtInput) {
    const now = new Date().toISOString();
    const debt: Debt = {
      id: shortId(),
      user_id: userId,
      person_name: input.person_name,
      type: input.type,
      amount: input.amount,
      remaining_amount: input.amount,
      due_date: input.due_date ?? null,
      status: "unpaid",
      note: input.note ?? null,
      created_at: now,
      updated_at: now,
    };
    if (isSupabaseConfigured) {
      const { id: _id, ...payload } = debt;
      const { data, error } = await supabase.from("debts").insert(payload).select("*").single();
      if (error) throw error;
      return data as Debt;
    }
    await updateDb((db) => ({ ...db, debts: [debt, ...db.debts] }));
    return debt;
  },

  async payDebt(id: string, amount: number) {
    let updated: Debt | undefined;
    if (isSupabaseConfigured) {
      const { data: current, error: findError } = await supabase.from("debts").select("*").eq("id", id).single();
      if (findError) throw findError;
      const remaining = Math.max(0, Number(current.remaining_amount) - amount);
      const status = remaining === 0 ? "paid" : "partially_paid";
      const { data, error } = await supabase.from("debts").update({ remaining_amount: remaining, status, updated_at: new Date().toISOString() }).eq("id", id).select("*").single();
      if (error) throw error;
      return data as Debt;
    }
    await updateDb((db) => ({
      ...db,
      debts: db.debts.map((debt) => {
        if (debt.id !== id) return debt;
        const remaining = Math.max(0, debt.remaining_amount - amount);
        updated = { ...debt, remaining_amount: remaining, status: remaining === 0 ? "paid" : "partially_paid", updated_at: new Date().toISOString() };
        return updated;
      }),
    }));
    if (!updated) throw new Error("Data hutang/piutang tidak ditemukan.");
    return updated;
  },

  async remove(id: string) {
    if (isSupabaseConfigured) {
      const { error } = await supabase.from("debts").delete().eq("id", id);
      if (error) throw error;
      return;
    }
    await updateDb((db) => ({ ...db, debts: db.debts.filter((debt) => debt.id !== id) }));
  },
};
