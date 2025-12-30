'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Expense, TimeFilter, Category } from '@/lib/types';
import {
  getExpenses,
  deleteExpense,
  filterExpensesByTime,
  calculateCategorySummary,
  formatCurrency
} from '@/lib/utils';
import ExpenseForm from '@/components/ExpenseForm';
import ExpenseList from '@/components/ExpenseList';
import CategorySummaryCard from '@/components/CategorySummary';

const TIME_FILTERS: { value: TimeFilter; label: string }[] = [
  { value: 'daily', label: 'today' },
  { value: 'weekly', label: 'week' },
  { value: 'monthly', label: 'month' },
];

const CATEGORY_OPTIONS: { value: Category | 'all'; label: string }[] = [
  { value: 'all', label: 'all categories' },
  { value: 'food', label: 'food' },
  { value: 'transport', label: 'transport' },
  { value: 'entertainment', label: 'entertainment' },
  { value: 'shopping', label: 'shopping' },
  { value: 'bills', label: 'bills' },
  { value: 'health', label: 'health' },
  { value: 'other', label: 'other' },
];

export default function Home() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('monthly');
  const [categoryFilter, setCategoryFilter] = useState<Category | 'all'>('all');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setExpenses(getExpenses());
    setIsLoaded(true);
  }, []);

  const handleExpenseAdded = useCallback((expense: Expense) => {
    setExpenses(prev => [expense, ...prev]);
  }, []);

  const handleDeleteExpense = useCallback((id: string) => {
    deleteExpense(id);
    setExpenses(prev => prev.filter(e => e.id !== id));
  }, []);

  // Apply filters
  const filteredExpenses = useMemo(() => {
    let result = filterExpensesByTime(expenses, timeFilter);
    if (categoryFilter !== 'all') {
      result = result.filter(e => e.category === categoryFilter);
    }
    return result;
  }, [expenses, timeFilter, categoryFilter]);

  const categorySummaries = useMemo(() =>
    calculateCategorySummary(filterExpensesByTime(expenses, timeFilter)),
    [expenses, timeFilter]
  );

  const totalSpent = useMemo(() =>
    filterExpensesByTime(expenses, timeFilter).reduce((sum, e) => sum + e.amount, 0),
    [expenses, timeFilter]
  );

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="terminal-spinner" />
      </div>
    );
  }

  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="mb-8">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-xl font-bold text-[var(--accent)] mb-1">
                BUDGET_TRACKER<span className="cursor-blink"></span>
              </h1>
              <p className="text-[var(--text-dim)] text-xs">
                {currentDate.toLowerCase()}
              </p>
            </div>
            <div className="text-right">
              <div className="stat-label">period total</div>
              <div className="stat-value">{formatCurrency(totalSpent)}</div>
            </div>
          </div>
        </header>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4 mb-6">
          {/* Time Filter Tabs */}
          <div className="terminal-tabs">
            {TIME_FILTERS.map((filter) => (
              <button
                key={filter.value}
                onClick={() => setTimeFilter(filter.value)}
                className={`terminal-tab ${timeFilter === filter.value ? 'active' : ''}`}
              >
                {filter.label}
              </button>
            ))}
          </div>

          {/* Category Filter */}
          <div className="flex items-center gap-2">
            <span className="text-[var(--text-dim)] text-xs">filter:</span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as Category | 'all')}
              className="terminal-select"
            >
              {CATEGORY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <div className="terminal-box terminal-box-content">
            <div className="stat-label">transactions</div>
            <div className="stat-value text-lg">{filteredExpenses.length}</div>
          </div>
          <div className="terminal-box terminal-box-content">
            <div className="stat-label">categories</div>
            <div className="stat-value text-lg">{categorySummaries.length}</div>
          </div>
          <div className="terminal-box terminal-box-content">
            <div className="stat-label">avg/txn</div>
            <div className="stat-value text-lg">
              {filteredExpenses.length > 0
                ? formatCurrency(totalSpent / filteredExpenses.length)
                : '$0.00'
              }
            </div>
          </div>
          <div className="terminal-box terminal-box-content">
            <div className="stat-label">top category</div>
            <div className="stat-value text-lg">
              {categorySummaries[0]?.category || '-'}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column */}
          <div className="space-y-6">
            <ExpenseForm onExpenseAdded={handleExpenseAdded} />
            <CategorySummaryCard summaries={categorySummaries} totalSpent={totalSpent} />
          </div>

          {/* Right Column - Transactions */}
          <div className="lg:col-span-2">
            <ExpenseList expenses={filteredExpenses} onDelete={handleDeleteExpense} />
          </div>
        </div>

      </div>
    </div>
  );
}
