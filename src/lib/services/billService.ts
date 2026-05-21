import { isBefore, parseISO } from "date-fns";
import { isSupabaseConfigured, supabase } from "../supabase/client";
import { shortId } from "../utils/format";
import { Bill, BillRepeatType } from "../../types/finance";
import { readDb, updateDb } from "./localStore";
import { transactionService } from "./transactionService";

export type BillInput = {
  name: string;
  amount: number;
  due_date: string;
  repeat_type: BillRepeatType;
  wallet_id?: string | null;
  category_id?: string | null;
  note?: string | null;
};

const withStatus = (bill: Bill): Bill => ({
  ...bill,
  status: bill.status === "paid" ? "paid" : isBefore(parseISO(bill.due_date), new Date()) ? "overdue" : "unpaid",
});

export const billService = {
  async list(userId: string): Promise<Bill[]> {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.from("bills").select("*").eq("user_id", userId).order("due_date");
      if (error) throw error;
      return (data ?? []).map((bill) => withStatus({ ...bill, amount: Number(bill.amount) } as Bill));
    }
    return (await readDb()).bills.map(withStatus);
  },

  async create(userId: string, input: BillInput) {
    const now = new Date().toISOString();
    const bill: Bill = {
      id: shortId(),
      user_id: userId,
      name: input.name,
      amount: input.amount,
      due_date: input.due_date,
      repeat_type: input.repeat_type,
      wallet_id: input.wallet_id ?? null,
      category_id: input.category_id ?? null,
      status: "unpaid",
      note: input.note ?? null,
      created_at: now,
      updated_at: now,
    };
    if (isSupabaseConfigured) {
      const { id: _id, ...payload } = bill;
      const { data, error } = await supabase.from("bills").insert(payload).select("*").single();
      if (error) throw error;
      return data as Bill;
    }
    await updateDb((db) => ({ ...db, bills: [bill, ...db.bills] }));
    return bill;
  },

  async markBillAsPaid(userId: string, billId: string) {
    const bill = (await this.list(userId)).find((item) => item.id === billId);
    if (!bill) throw new Error("Tagihan tidak ditemukan.");
    if (bill.wallet_id) {
      await transactionService.createTransaction(userId, {
        wallet_id: bill.wallet_id,
        category_id: bill.category_id,
        type: "expense",
        amount: bill.amount,
        date: new Date().toISOString(),
        note: `Bayar tagihan ${bill.name}`,
      });
    }
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.from("bills").update({ status: "paid", updated_at: new Date().toISOString() }).eq("id", billId).select("*").single();
      if (error) throw error;
      return data as Bill;
    }
    let updated: Bill | undefined;
    await updateDb((db) => ({
      ...db,
      bills: db.bills.map((item) => {
        if (item.id !== billId) return item;
        updated = { ...item, status: "paid", updated_at: new Date().toISOString() };
        return updated;
      }),
    }));
    if (!updated) throw new Error("Tagihan tidak ditemukan.");
    return updated;
  },
};
