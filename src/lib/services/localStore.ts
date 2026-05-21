import AsyncStorage from "@react-native-async-storage/async-storage";
import { defaultCategories, defaultWallets, mockUserId } from "../constants/defaults";
import { AppSettings, Bill, Budget, Category, Debt, SavingTransaction, SavingsGoal, Transaction, Wallet } from "../../types/finance";

export type LocalDb = {
  wallets: Wallet[];
  categories: Category[];
  transactions: Transaction[];
  savingsGoals: SavingsGoal[];
  savingTransactions: SavingTransaction[];
  budgets: Budget[];
  debts: Debt[];
  bills: Bill[];
  settings: AppSettings;
};

const key = "finara:local-db";

const defaultDb = (): LocalDb => ({
  wallets: defaultWallets(mockUserId),
  categories: defaultCategories(mockUserId),
  transactions: [],
  savingsGoals: [],
  savingTransactions: [],
  budgets: [],
  debts: [],
  bills: [],
  settings: {
    user_id: mockUserId,
    currency: "IDR",
    date_format: "dd MMM yyyy",
    privacy_mode: false,
    dark_mode: false,
    updated_at: new Date().toISOString(),
  },
});

export const readDb = async (): Promise<LocalDb> => {
  const raw = await AsyncStorage.getItem(key);
  if (!raw) {
    const initial = defaultDb();
    await AsyncStorage.setItem(key, JSON.stringify(initial));
    return initial;
  }
  const parsed = JSON.parse(raw) as LocalDb;
  return {
    ...defaultDb(),
    ...parsed,
    settings: { ...defaultDb().settings, ...parsed.settings },
  };
};

export const writeDb = async (db: LocalDb) => {
  await AsyncStorage.setItem(key, JSON.stringify(db));
  return db;
};

export const updateDb = async (mutator: (db: LocalDb) => LocalDb | Promise<LocalDb>) => {
  const db = await readDb();
  const next = await mutator(db);
  await writeDb(next);
  return next;
};

export const resetLocalDbForUser = async () => {
  await writeDb(defaultDb());
};
