export type TransactionType = "income" | "expense" | "transfer";
export type WalletType = "cash" | "bank" | "ewallet" | "savings" | "investment" | "other";
export type CategoryType = "income" | "expense";
export type SavingTxType = "deposit" | "withdraw";
export type GoalStatus = "on_track" | "behind" | "completed";
export type DebtType = "debt" | "receivable";
export type DebtStatus = "unpaid" | "partially_paid" | "paid";
export type BillRepeatType = "none" | "daily" | "weekly" | "monthly" | "yearly";
export type BillStatus = "unpaid" | "paid" | "overdue";

export type Profile = {
  id: string;
  full_name: string | null;
  email: string | null;
  created_at: string;
  updated_at: string;
};

export type Wallet = {
  id: string;
  user_id: string;
  name: string;
  type: WalletType;
  balance: number;
  initial_balance: number;
  icon: string;
  color: string;
  created_at: string;
  updated_at: string;
};

export type Category = {
  id: string;
  user_id: string;
  name: string;
  type: CategoryType;
  icon: string;
  color: string;
  created_at: string;
};

export type Transaction = {
  id: string;
  user_id: string;
  wallet_id: string;
  destination_wallet_id: string | null;
  category_id: string | null;
  type: TransactionType;
  amount: number;
  date: string;
  note: string | null;
  created_at: string;
  updated_at: string;
};

export type SavingsGoal = {
  id: string;
  user_id: string;
  name: string;
  target_amount: number;
  current_amount: number;
  deadline: string | null;
  icon: string;
  color: string;
  status: GoalStatus;
  created_at: string;
  updated_at: string;
};

export type SavingTransaction = {
  id: string;
  user_id: string;
  goal_id: string;
  wallet_id: string;
  type: SavingTxType;
  amount: number;
  date: string;
  note: string | null;
  created_at: string;
};

export type Budget = {
  id: string;
  user_id: string;
  category_id: string;
  amount: number;
  month: number;
  year: number;
  created_at: string;
  updated_at: string;
};

export type Debt = {
  id: string;
  user_id: string;
  person_name: string;
  type: DebtType;
  amount: number;
  remaining_amount: number;
  due_date: string | null;
  status: DebtStatus;
  note: string | null;
  created_at: string;
  updated_at: string;
};

export type Bill = {
  id: string;
  user_id: string;
  name: string;
  amount: number;
  due_date: string;
  repeat_type: BillRepeatType;
  wallet_id: string | null;
  category_id: string | null;
  status: BillStatus;
  note: string | null;
  created_at: string;
  updated_at: string;
};

export type AppSettings = {
  user_id: string;
  currency: "IDR";
  date_format: string;
  privacy_mode: boolean;
  dark_mode: boolean;
  updated_at: string;
};

export type DashboardSummary = {
  totalBalance: number;
  monthIncome: number;
  monthExpense: number;
  savingsTotal: number;
  remainingBudget: number;
  recentTransactions: Transaction[];
  budgetWarnings: BudgetUsage[];
  insights: string[];
  healthScore: HealthScore;
};

export type BudgetUsage = {
  budget: Budget;
  category: Category | null;
  used: number;
  remaining: number;
  percentage: number;
};

export type ReportSummary = {
  income: number;
  expense: number;
  net: number;
  savingRate: number;
  expenseByCategory: Array<{ name: string; amount: number; color: string }>;
  incomeByCategory: Array<{ name: string; amount: number; color: string }>;
  topExpenses: Transaction[];
  monthComparison: number;
  insights: string[];
};

export type HealthScore = {
  score: number;
  label: "Sehat" | "Cukup Sehat" | "Perlu Diperbaiki" | "Bahaya";
  description: string;
};

export type TransactionInput = {
  wallet_id: string;
  destination_wallet_id?: string | null;
  category_id?: string | null;
  type: TransactionType;
  amount: number;
  date: string;
  note?: string | null;
};
