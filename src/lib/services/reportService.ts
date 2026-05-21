import { isWithinInterval, parseISO, subMonths } from "date-fns";
import { getCurrentMonthRange } from "../utils/format";
import { DashboardSummary, HealthScore, ReportSummary } from "../../types/finance";
import { budgetService } from "./budgetService";
import { categoryService } from "./categoryService";
import { savingsService } from "./savingsService";
import { transactionService } from "./transactionService";
import { walletService } from "./walletService";
import { debtService } from "./debtService";

export const calculateFinancialHealthScore = async (userId: string, date = new Date()): Promise<HealthScore> => {
  const [transactions, budgets, debts] = await Promise.all([
    transactionService.monthTransactions(userId, date),
    budgetService.usage(userId, date),
    debtService.list(userId),
  ]);
  const income = transactions.filter((tx) => tx.type === "income").reduce((sum, tx) => sum + tx.amount, 0);
  const expense = transactions.filter((tx) => tx.type === "expense").reduce((sum, tx) => sum + tx.amount, 0);
  const savingRate = income > 0 ? Math.max(0, ((income - expense) / income) * 100) : 0;
  const expenseRatio = income > 0 ? Math.max(0, 100 - (expense / income) * 100) : 20;
  const budgetCompliance = budgets.length === 0 ? 70 : budgets.filter((item) => item.percentage <= 100).length / budgets.length * 100;
  const totalDebt = debts.filter((debt) => debt.type === "debt" && debt.status !== "paid").reduce((sum, debt) => sum + debt.remaining_amount, 0);
  const debtRatio = income > 0 ? Math.max(0, 100 - (totalDebt / income) * 50) : 70;
  const consistency = Math.min(100, transactions.length * 6);
  const score = Math.round((savingRate * 0.3) + (expenseRatio * 0.25) + (budgetCompliance * 0.2) + (debtRatio * 0.15) + (consistency * 0.1));
  if (score >= 80) return { score, label: "Sehat", description: "Arus kas, budget, dan tabungan terlihat stabil." };
  if (score >= 60) return { score, label: "Cukup Sehat", description: "Fondasi sudah baik, masih ada ruang untuk menekan pengeluaran." };
  if (score >= 40) return { score, label: "Perlu Diperbaiki", description: "Mulai rapikan budget dan tingkatkan rasio tabungan." };
  return { score, label: "Bahaya", description: "Prioritaskan kontrol pengeluaran dan pembayaran kewajiban." };
};

export const reportService = {
  async calculateDashboardSummary(userId: string): Promise<DashboardSummary> {
    const [wallets, transactions, goals, budgetUsage, healthScore] = await Promise.all([
      walletService.list(userId),
      transactionService.monthTransactions(userId),
      savingsService.list(userId),
      budgetService.usage(userId),
      calculateFinancialHealthScore(userId),
    ]);
    const totalBalance = wallets.reduce((sum, wallet) => sum + wallet.balance, 0);
    const monthIncome = transactions.filter((tx) => tx.type === "income").reduce((sum, tx) => sum + tx.amount, 0);
    const monthExpense = transactions.filter((tx) => tx.type === "expense").reduce((sum, tx) => sum + tx.amount, 0);
    const savingsTotal = goals.reduce((sum, goal) => sum + goal.current_amount, 0);
    const remainingBudget = budgetUsage.reduce((sum, item) => sum + Math.max(item.remaining, 0), 0);
    const foodWarning = budgetUsage.find((item) => item.percentage >= 80);
    const insights = [
      monthIncome > monthExpense
        ? `Kamu masih bisa menabung sekitar ${Math.round(((monthIncome - monthExpense) / Math.max(monthIncome, 1)) * 100)}% dari pemasukan bulan ini.`
        : "Pengeluaran bulan ini sudah melewati pemasukan. Cek ulang kategori terbesar.",
      foodWarning ? `Budget ${foodWarning.category?.name ?? "kategori"} sudah terpakai ${foodWarning.percentage}%.` : "Budget utama masih aman bulan ini.",
      goals.length > 0 ? `${goals.length} target tabungan sedang aktif.` : "Buat target tabungan pertama agar progres lebih terarah.",
    ];
    return {
      totalBalance,
      monthIncome,
      monthExpense,
      savingsTotal,
      remainingBudget,
      recentTransactions: (await transactionService.list(userId)).slice(0, 5),
      budgetWarnings: budgetUsage.filter((item) => item.percentage >= 80),
      insights,
      healthScore,
    };
  },

  async monthlyReport(userId: string, date = new Date()): Promise<ReportSummary> {
    const [transactions, categories] = await Promise.all([
      transactionService.list(userId),
      categoryService.list(userId),
    ]);
    const range = getCurrentMonthRange(date);
    const previousRange = getCurrentMonthRange(subMonths(date, 1));
    const current = transactions.filter((tx) => isWithinInterval(parseISO(tx.date), { start: range.start, end: range.end }));
    const previous = transactions.filter((tx) => isWithinInterval(parseISO(tx.date), { start: previousRange.start, end: previousRange.end }));
    const income = current.filter((tx) => tx.type === "income").reduce((sum, tx) => sum + tx.amount, 0);
    const expense = current.filter((tx) => tx.type === "expense").reduce((sum, tx) => sum + tx.amount, 0);
    const previousExpense = previous.filter((tx) => tx.type === "expense").reduce((sum, tx) => sum + tx.amount, 0);
    const byCategory = (type: "income" | "expense") =>
      categories
        .filter((category) => category.type === type)
        .map((category) => ({
          name: category.name,
          color: category.color,
          amount: current.filter((tx) => tx.type === type && tx.category_id === category.id).reduce((sum, tx) => sum + tx.amount, 0),
        }))
        .filter((item) => item.amount > 0)
        .sort((a, b) => b.amount - a.amount);
    const expenseByCategory = byCategory("expense");
    const topCategory = expenseByCategory[0];
    const monthComparison = previousExpense > 0 ? Math.round(((expense - previousExpense) / previousExpense) * 100) : 0;
    return {
      income,
      expense,
      net: income - expense,
      savingRate: income > 0 ? Math.round(((income - expense) / income) * 100) : 0,
      expenseByCategory,
      incomeByCategory: byCategory("income"),
      topExpenses: current.filter((tx) => tx.type === "expense").sort((a, b) => b.amount - a.amount).slice(0, 5),
      monthComparison,
      insights: [
        topCategory ? `Kategori paling boros bulan ini adalah ${topCategory.name}.` : "Belum ada pengeluaran bulan ini.",
        monthComparison > 0 ? `Pengeluaran naik ${monthComparison}% dibanding bulan lalu.` : `Pengeluaran turun ${Math.abs(monthComparison)}% dibanding bulan lalu.`,
        income > expense ? "Cashflow bulan ini positif." : "Cashflow bulan ini negatif, cek transaksi besar.",
      ],
    };
  },
};
