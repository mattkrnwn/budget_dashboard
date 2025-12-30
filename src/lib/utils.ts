import { Expense, TimeFilter, CategorySummary, Category } from './types';

const STORAGE_KEY = 'budget_dashboard_expenses';

export function getExpenses(): Expense[] {
    if (typeof window === 'undefined') return [];
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
}

export function saveExpense(expense: Expense): void {
    const expenses = getExpenses();
    expenses.unshift(expense);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
}

export function deleteExpense(id: string): void {
    const expenses = getExpenses().filter(e => e.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
}

export function generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function filterExpensesByTime(expenses: Expense[], filter: TimeFilter): Expense[] {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    let startDate: Date;

    switch (filter) {
        case 'daily':
            startDate = startOfDay;
            break;
        case 'weekly':
            const dayOfWeek = now.getDay();
            startDate = new Date(startOfDay);
            startDate.setDate(startDate.getDate() - dayOfWeek);
            break;
        case 'monthly':
            startDate = new Date(now.getFullYear(), now.getMonth(), 1);
            break;
    }

    return expenses.filter(expense => {
        // Use createdAt timestamp for accurate filtering
        const expenseDate = new Date(expense.createdAt);
        return expenseDate >= startDate;
    });
}

export function calculateCategorySummary(expenses: Expense[]): CategorySummary[] {
    const totals: Record<Category, { total: number; count: number }> = {
        food: { total: 0, count: 0 },
        transport: { total: 0, count: 0 },
        entertainment: { total: 0, count: 0 },
        shopping: { total: 0, count: 0 },
        bills: { total: 0, count: 0 },
        health: { total: 0, count: 0 },
        other: { total: 0, count: 0 },
    };

    let grandTotal = 0;

    expenses.forEach(expense => {
        totals[expense.category].total += expense.amount;
        totals[expense.category].count += 1;
        grandTotal += expense.amount;
    });

    return Object.entries(totals)
        .map(([category, data]) => ({
            category: category as Category,
            total: data.total,
            count: data.count,
            percentage: grandTotal > 0 ? (data.total / grandTotal) * 100 : 0,
        }))
        .filter(summary => summary.count > 0)
        .sort((a, b) => b.total - a.total);
}

export function formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
    }).format(amount);
}

export function formatDate(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const expenseDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

    if (expenseDate.getTime() === today.getTime()) {
        return 'Today';
    } else if (expenseDate.getTime() === yesterday.getTime()) {
        return 'Yesterday';
    } else {
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
        });
    }
}
