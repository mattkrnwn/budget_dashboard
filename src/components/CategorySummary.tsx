'use client';

import { CategorySummary, CATEGORY_CONFIG } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';

interface CategorySummaryCardProps {
    summaries: CategorySummary[];
    totalSpent: number;
}

export default function CategorySummaryCard({ summaries, totalSpent }: CategorySummaryCardProps) {
    if (summaries.length === 0) {
        return null;
    }

    return (
        <div className="terminal-box">
            <div className="terminal-box-header">
                <span>◆</span>
                <span>breakdown</span>
            </div>
            <div className="terminal-box-content space-y-3">
                {summaries.map((summary) => (
                    <div key={summary.category} className="animate-in">
                        <div className="flex items-center justify-between mb-1">
                            <span className={`terminal-badge badge-${summary.category}`}>
                                {summary.category}
                            </span>
                            <span className="text-sm tabular-nums">
                                {formatCurrency(summary.total)}
                                <span className="text-[var(--text-dim)] ml-2">
                                    ({summary.percentage.toFixed(0)}%)
                                </span>
                            </span>
                        </div>
                        <div className="terminal-progress">
                            <div
                                className="terminal-progress-bar"
                                style={{
                                    width: `${summary.percentage}%`,
                                }}
                            />
                        </div>
                    </div>
                ))}

                <div className="pt-3 mt-3 border-t border-[var(--border-color)]">
                    <div className="flex items-center justify-between">
                        <span className="text-[var(--text-muted)] text-xs uppercase tracking-wider">total</span>
                        <span className="stat-value text-lg">{formatCurrency(totalSpent)}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
