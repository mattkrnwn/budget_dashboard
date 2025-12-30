'use client';

import { useState } from 'react';
import { Expense, Category } from '@/lib/types';
import { generateId, saveExpense } from '@/lib/utils';

interface ExpenseFormProps {
    onExpenseAdded: (expense: Expense) => void;
}

export default function ExpenseForm({ onExpenseAdded }: ExpenseFormProps) {
    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [status, setStatus] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setStatus('');

        if (!description.trim()) {
            setError('ERR: description required');
            return;
        }

        const numAmount = parseFloat(amount);
        if (isNaN(numAmount) || numAmount <= 0) {
            setError('ERR: invalid amount');
            return;
        }

        setIsLoading(true);
        setStatus('analyzing...');

        try {
            const response = await fetch('/api/categorize', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ description: description.trim() }),
            });

            const data = await response.json();
            const category: Category = data.category || 'other';

            const now = new Date();
            const expense: Expense = {
                id: generateId(),
                description: description.trim(),
                amount: numAmount,
                category,
                date: now.toISOString().split('T')[0],
                createdAt: now.toISOString(),
            };

            saveExpense(expense);
            onExpenseAdded(expense);

            setStatus(`OK: categorized as [${category.toUpperCase()}]`);
            setDescription('');
            setAmount('');

            setTimeout(() => setStatus(''), 3000);
        } catch (err) {
            console.error('Failed to add expense:', err);
            setError('ERR: categorization failed');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="terminal-box">
            <div className="terminal-box-header">
                <span>◆</span>
                <span>new_transaction</span>
            </div>
            <form onSubmit={handleSubmit} className="terminal-box-content">
                <div className="space-y-4">
                    <div>
                        <label className="block text-[var(--text-muted)] text-xs uppercase tracking-wider mb-2">
                            description
                        </label>
                        <input
                            type="text"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="e.g. shake shack, h&m, uber"
                            className="terminal-input"
                            disabled={isLoading}
                        />
                    </div>

                    <div>
                        <label className="block text-[var(--text-muted)] text-xs uppercase tracking-wider mb-2">
                            amount (usd)
                        </label>
                        <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder="0.00"
                            className="terminal-input"
                            disabled={isLoading}
                        />
                    </div>

                    {error && (
                        <div className="text-[var(--danger)] text-sm animate-in">
                            {error}
                        </div>
                    )}

                    {status && !error && (
                        <div className="text-[var(--accent)] text-sm animate-in">
                            {status}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="terminal-btn terminal-btn-primary w-full"
                    >
                        {isLoading ? (
                            <>
                                <span className="terminal-spinner" />
                                processing
                            </>
                        ) : (
                            '[ submit ]'
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}
