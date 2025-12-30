'use client';

import { Expense, CATEGORY_CONFIG } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';

interface ExpenseListProps {
    expenses: Expense[];
    onDelete: (id: string) => void;
}

function formatTime(isoString: string): string {
    const date = new Date(isoString);
    return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    });
}

function formatDateShort(isoString: string): string {
    const date = new Date(isoString);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const expenseDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

    if (expenseDate.getTime() === today.getTime()) {
        return 'today';
    }

    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    if (expenseDate.getTime() === yesterday.getTime()) {
        return 'yesterday';
    }

    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
    }).toLowerCase();
}

export default function ExpenseList({ expenses, onDelete }: ExpenseListProps) {
    if (expenses.length === 0) {
        return (
            <div className="terminal-box">
                <div className="terminal-box-header">
                    <span>◆</span>
                    <span>transactions</span>
                </div>
                <div className="terminal-box-content text-center py-8">
                    <div className="text-[var(--text-dim)]">no transactions found</div>
                    <div className="text-[var(--text-dim)] text-xs mt-1">add an expense to get started</div>
                </div>
            </div>
        );
    }

    return (
        <div className="terminal-box">
            <div className="terminal-box-header">
                <span>◆</span>
                <span>transactions</span>
                <span className="ml-auto text-[var(--accent)]">{expenses.length} records</span>
            </div>
            <div className="overflow-x-auto">
                <table className="terminal-table">
                    <thead>
                        <tr>
                            <th>timestamp</th>
                            <th>description</th>
                            <th>category</th>
                            <th className="text-right">amount</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
                        {expenses.map((expense, index) => (
                            <tr key={expense.id} className="animate-in" style={{ animationDelay: `${index * 30}ms` }}>
                                <td className="text-[var(--text-muted)] whitespace-nowrap">
                                    <span className="text-[var(--text-dim)]">{formatDateShort(expense.createdAt)}</span>
                                    {' '}
                                    <span>{formatTime(expense.createdAt)}</span>
                                </td>
                                <td className="max-w-[200px] truncate">
                                    {expense.description}
                                </td>
                                <td>
                                    <span className={`terminal-badge badge-${expense.category}`}>
                                        {expense.category}
                                    </span>
                                </td>
                                <td className="text-right font-bold tabular-nums">
                                    {formatCurrency(expense.amount)}
                                </td>
                                <td className="text-right">
                                    <button
                                        onClick={() => onDelete(expense.id)}
                                        className="terminal-btn terminal-btn-danger terminal-btn-sm"
                                        title="Delete"
                                    >
                                        ×
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
