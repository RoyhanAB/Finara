import { isWithinInterval, parseISO } from "date-fns";
import { isSupabaseConfigured, supabase } from "../supabase/client";
import { getCurrentMonthRange, shortId } from "../utils/format";
import { Transaction, TransactionInput } from "../../types/finance";
import { readDb, updateDb } from "./localStore";
import { walletService } from "./walletService";

const normalize = (transaction: Record<string, unknown>) =>
  ({ ...transaction, amount: Number(transaction.amount) }) as Transaction;

const applyWalletEffect = async (transaction: Transaction, direction: 1 | -1) => {
  const amount = transaction.amount * direction;
  if (transaction.type === "income") {
    await walletService.adjustBalance(transaction.wallet_id, amount);
  }
  if (transaction.type === "expense") {
    await walletService.adjustBalance(transaction.wallet_id, -amount);
  }
  if (transaction.type === "transfer" && transaction.destination_wallet_id) {
    await walletService.adjustBalance(transaction.wallet_id, -amount);
    await walletService.adjustBalance(transaction.destination_wallet_id, amount);
  }
};

export const transactionService = {
  async list(userId: string): Promise<Transaction[]> {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from("transactions")
        .select("*")
        .eq("user_id", userId)
        .order("date", { ascending: false });
      if (error) throw error;
      return (data ?? []).map(normalize);
    }
    return (await readDb()).transactions.sort((a, b) => b.date.localeCompare(a.date));
  },

  async createTransaction(userId: string, input: TransactionInput): Promise<Transaction> {
    const now = new Date().toISOString();
    const transaction: Transaction = {
      id: shortId(),
      user_id: userId,
      wallet_id: input.wallet_id,
      destination_wallet_id: input.destination_wallet_id ?? null,
      category_id: input.type === "transfer" ? null : input.category_id ?? null,
      type: input.type,
      amount: input.amount,
      date: input.date,
      note: input.note ?? null,
      created_at: now,
      updated_at: now,
    };

    if (isSupabaseConfigured) {
      await applyWalletEffect(transaction, 1);
      const { id: _id, ...payload } = transaction;
      const { data, error } = await supabase.from("transactions").insert(payload).select("*").single();
      if (error) {
        await applyWalletEffect(transaction, -1);
        throw error;
      }
      return normalize(data);
    }

    await updateDb((db) => {
      const wallets = db.wallets.map((wallet) => {
        if (transaction.type === "income" && wallet.id === transaction.wallet_id) return { ...wallet, balance: wallet.balance + transaction.amount };
        if (transaction.type === "expense" && wallet.id === transaction.wallet_id) return { ...wallet, balance: wallet.balance - transaction.amount };
        if (transaction.type === "transfer" && wallet.id === transaction.wallet_id) return { ...wallet, balance: wallet.balance - transaction.amount };
        if (transaction.type === "transfer" && wallet.id === transaction.destination_wallet_id) return { ...wallet, balance: wallet.balance + transaction.amount };
        return wallet;
      });
      return { ...db, wallets, transactions: [transaction, ...db.transactions] };
    });
    return transaction;
  },

  async createTransfer(userId: string, input: TransactionInput) {
    return this.createTransaction(userId, { ...input, type: "transfer" });
  },

  async updateTransaction(id: string, input: TransactionInput): Promise<Transaction> {
    const previous = (await this.findById(id));
    if (!previous) throw new Error("Transaksi tidak ditemukan.");
    const updated: Transaction = {
      ...previous,
      ...input,
      destination_wallet_id: input.destination_wallet_id ?? null,
      category_id: input.type === "transfer" ? null : input.category_id ?? null,
      updated_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured) {
      await applyWalletEffect(previous, -1);
      await applyWalletEffect(updated, 1);
      const { data, error } = await supabase.from("transactions").update(updated).eq("id", id).select("*").single();
      if (error) throw error;
      return normalize(data);
    }

    await updateDb((db) => {
      let wallets = [...db.wallets];
      const apply = (tx: Transaction, direction: 1 | -1) => {
        wallets = wallets.map((wallet) => {
          const amount = tx.amount * direction;
          if (tx.type === "income" && wallet.id === tx.wallet_id) return { ...wallet, balance: wallet.balance + amount };
          if (tx.type === "expense" && wallet.id === tx.wallet_id) return { ...wallet, balance: wallet.balance - amount };
          if (tx.type === "transfer" && wallet.id === tx.wallet_id) return { ...wallet, balance: wallet.balance - amount };
          if (tx.type === "transfer" && wallet.id === tx.destination_wallet_id) return { ...wallet, balance: wallet.balance + amount };
          return wallet;
        });
      };
      apply(previous, -1);
      apply(updated, 1);
      return { ...db, wallets, transactions: db.transactions.map((tx) => (tx.id === id ? updated : tx)) };
    });
    return updated;
  },

  async deleteTransaction(id: string) {
    const previous = await this.findById(id);
    if (!previous) return;
    if (isSupabaseConfigured) {
      await applyWalletEffect(previous, -1);
      const { error } = await supabase.from("transactions").delete().eq("id", id);
      if (error) throw error;
      return;
    }
    await updateDb((db) => {
      let wallets = [...db.wallets];
      const amount = previous.amount;
      wallets = wallets.map((wallet) => {
        if (previous.type === "income" && wallet.id === previous.wallet_id) return { ...wallet, balance: wallet.balance - amount };
        if (previous.type === "expense" && wallet.id === previous.wallet_id) return { ...wallet, balance: wallet.balance + amount };
        if (previous.type === "transfer" && wallet.id === previous.wallet_id) return { ...wallet, balance: wallet.balance + amount };
        if (previous.type === "transfer" && wallet.id === previous.destination_wallet_id) return { ...wallet, balance: wallet.balance - amount };
        return wallet;
      });
      return { ...db, wallets, transactions: db.transactions.filter((tx) => tx.id !== id) };
    });
  },

  async findById(id: string): Promise<Transaction | null> {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.from("transactions").select("*").eq("id", id).single();
      if (error) return null;
      return normalize(data);
    }
    return (await readDb()).transactions.find((tx) => tx.id === id) ?? null;
  },

  async monthTransactions(userId: string, date = new Date()) {
    const range = getCurrentMonthRange(date);
    return (await this.list(userId)).filter((tx) =>
      isWithinInterval(parseISO(tx.date), { start: range.start, end: range.end }),
    );
  },
};
