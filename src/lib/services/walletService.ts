import { defaultWallets } from "../constants/defaults";
import { isSupabaseConfigured, supabase } from "../supabase/client";
import { shortId } from "../utils/format";
import { Wallet, WalletType } from "../../types/finance";
import { readDb, updateDb } from "./localStore";

export type WalletInput = {
  name: string;
  type: WalletType;
  balance: number;
  icon?: string;
  color?: string;
};

export const walletService = {
  async ensureDefaultWallets(userId: string) {
    const wallets = await this.list(userId);
    if (wallets.length > 0) return wallets;
    const defaults = defaultWallets(userId);
    if (isSupabaseConfigured) {
      const payload = defaults.map(({ id: _id, ...wallet }) => wallet);
      const { data, error } = await supabase.from("wallets").insert(payload).select("*");
      if (error) throw error;
      return (data ?? []).map((wallet) => ({ ...wallet, balance: Number(wallet.balance), initial_balance: Number(wallet.initial_balance) })) as Wallet[];
    }
    await updateDb((db) => ({ ...db, wallets: defaults }));
    return defaults;
  },

  async list(userId: string): Promise<Wallet[]> {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.from("wallets").select("*").eq("user_id", userId).order("created_at");
      if (error) throw error;
      return (data ?? []).map((wallet) => ({ ...wallet, balance: Number(wallet.balance), initial_balance: Number(wallet.initial_balance) })) as Wallet[];
    }
    return (await readDb()).wallets;
  },

  async get(id: string): Promise<Wallet | null> {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.from("wallets").select("*").eq("id", id).single();
      if (error) return null;
      return { ...data, balance: Number(data.balance), initial_balance: Number(data.initial_balance) } as Wallet;
    }
    return (await readDb()).wallets.find((wallet) => wallet.id === id) ?? null;
  },

  async create(userId: string, input: WalletInput): Promise<Wallet> {
    const now = new Date().toISOString();
    const wallet: Wallet = {
      id: shortId(),
      user_id: userId,
      name: input.name,
      type: input.type,
      balance: input.balance,
      initial_balance: input.balance,
      icon: input.icon ?? "Wallet",
      color: input.color ?? "#10B981",
      created_at: now,
      updated_at: now,
    };
    if (isSupabaseConfigured) {
      const { id: _id, ...payload } = wallet;
      const { data, error } = await supabase.from("wallets").insert(payload).select("*").single();
      if (error) throw error;
      return { ...data, balance: Number(data.balance), initial_balance: Number(data.initial_balance) } as Wallet;
    }
    await updateDb((db) => ({ ...db, wallets: [wallet, ...db.wallets] }));
    return wallet;
  },

  async update(id: string, input: Partial<WalletInput>): Promise<Wallet> {
    if (isSupabaseConfigured) {
      const patch = { ...input, updated_at: new Date().toISOString() };
      const { data, error } = await supabase.from("wallets").update(patch).eq("id", id).select("*").single();
      if (error) throw error;
      return { ...data, balance: Number(data.balance), initial_balance: Number(data.initial_balance) } as Wallet;
    }
    let updated: Wallet | undefined;
    await updateDb((db) => ({
      ...db,
      wallets: db.wallets.map((wallet) => {
        if (wallet.id !== id) return wallet;
        updated = { ...wallet, ...input, updated_at: new Date().toISOString() };
        return updated;
      }),
    }));
    if (!updated) throw new Error("Wallet tidak ditemukan.");
    return updated;
  },

  async adjustBalance(id: string, delta: number) {
    const wallet = await this.get(id);
    if (!wallet) throw new Error("Wallet tidak ditemukan.");
    return this.update(id, { balance: wallet.balance + delta });
  },

  async remove(id: string) {
    if (isSupabaseConfigured) {
      const { error } = await supabase.from("wallets").delete().eq("id", id);
      if (error) throw error;
      return;
    }
    await updateDb((db) => ({ ...db, wallets: db.wallets.filter((wallet) => wallet.id !== id) }));
  },
};
