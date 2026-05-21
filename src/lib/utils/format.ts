import { endOfMonth, format, formatDistanceToNowStrict, startOfMonth } from "date-fns";
import { id } from "date-fns/locale";
import { Transaction } from "../../types/finance";

export const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Math.round(amount)).replace(/\s/g, " ");

export const parseCurrency = (input: string) => {
  const numeric = input.replace(/[^\d]/g, "");
  return Number(numeric || 0);
};

export const formatDate = (date: string | Date, pattern = "dd MMM yyyy") =>
  format(typeof date === "string" ? new Date(date) : date, pattern, { locale: id });

export const getCurrentMonthRange = (date = new Date()) => ({
  start: startOfMonth(date),
  end: endOfMonth(date),
  month: date.getMonth() + 1,
  year: date.getFullYear(),
});

export const calculatePercentage = (value: number, target: number) => {
  if (target <= 0) return 0;
  return Math.min(100, Math.round((value / target) * 100));
};

export const getMonthName = (month: number) =>
  format(new Date(2024, month - 1, 1), "MMMM", { locale: id });

export const maskCurrencyIfPrivate = (amount: number, privateMode: boolean) =>
  privateMode ? "Rp •••••••" : formatCurrency(amount);

export const groupTransactionsByDate = (transactions: Transaction[]) =>
  transactions.reduce<Record<string, Transaction[]>>((acc, transaction) => {
    const key = formatDate(transaction.date);
    acc[key] = [...(acc[key] ?? []), transaction];
    return acc;
  }, {});

export const relativeDate = (date: string) =>
  formatDistanceToNowStrict(new Date(date), { addSuffix: true, locale: id });

export const shortId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
