import { Category, Wallet } from "../../types/finance";

const now = () => new Date().toISOString();
const id = (value: string) => value;

export const mockUserId = "mock-user";

export const defaultWallets = (userId: string): Wallet[] => [
  {
    id: id("wallet-cash"),
    user_id: userId,
    name: "Cash",
    type: "cash",
    balance: 0,
    initial_balance: 0,
    icon: "Wallet",
    color: "#10B981",
    created_at: now(),
    updated_at: now(),
  },
  {
    id: id("wallet-bank"),
    user_id: userId,
    name: "Bank",
    type: "bank",
    balance: 0,
    initial_balance: 0,
    icon: "Landmark",
    color: "#2563EB",
    created_at: now(),
    updated_at: now(),
  },
  {
    id: id("wallet-ewallet"),
    user_id: userId,
    name: "E-Wallet",
    type: "ewallet",
    balance: 0,
    initial_balance: 0,
    icon: "Smartphone",
    color: "#F59E0B",
    created_at: now(),
    updated_at: now(),
  },
];

export const defaultExpenseCategories = (userId: string): Category[] => [
  ["Makanan", "Utensils", "#F97316"],
  ["Transportasi", "Car", "#0EA5E9"],
  ["Belanja", "ShoppingBag", "#EC4899"],
  ["Hiburan", "Gamepad2", "#8B5CF6"],
  ["Pendidikan", "GraduationCap", "#6366F1"],
  ["Kesehatan", "HeartPulse", "#EF4444"],
  ["Pulsa & Internet", "Wifi", "#14B8A6"],
  ["Tagihan", "Receipt", "#64748B"],
  ["Cicilan", "CreditCard", "#A855F7"],
  ["Sedekah", "HandHeart", "#22C55E"],
  ["Lainnya", "MoreHorizontal", "#71717A"],
].map(([name, icon, color], index) => ({
  id: id(`expense-${index + 1}`),
  user_id: userId,
  name,
  type: "expense",
  icon,
  color,
  created_at: now(),
}));

export const defaultIncomeCategories = (userId: string): Category[] => [
  ["Gaji", "BriefcaseBusiness", "#10B981"],
  ["Freelance", "Laptop", "#06B6D4"],
  ["Bisnis", "Store", "#2563EB"],
  ["Bonus", "Sparkles", "#F59E0B"],
  ["Hadiah", "Gift", "#EC4899"],
  ["Lainnya", "MoreHorizontal", "#71717A"],
].map(([name, icon, color], index) => ({
  id: id(`income-${index + 1}`),
  user_id: userId,
  name,
  type: "income",
  icon,
  color,
  created_at: now(),
}));

export const defaultCategories = (userId: string) => [
  ...defaultExpenseCategories(userId),
  ...defaultIncomeCategories(userId),
];
