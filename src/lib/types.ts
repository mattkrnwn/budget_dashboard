export type Category =
    | 'food'
    | 'transport'
    | 'entertainment'
    | 'shopping'
    | 'bills'
    | 'health'
    | 'other';

export interface Expense {
    id: string;
    description: string;
    amount: number;
    category: Category;
    date: string; // ISO date string
    createdAt: string; // ISO timestamp
}

export type TimeFilter = 'daily' | 'weekly' | 'monthly';

export interface CategorySummary {
    category: Category;
    total: number;
    count: number;
    percentage: number;
}

export const CATEGORY_CONFIG: Record<Category, { label: string; icon: string; color: string }> = {
    food: { label: 'Food & Dining', icon: 'UtensilsCrossed', color: '#ffffff' },
    transport: { label: 'Transport', icon: 'Car', color: '#cccccc' },
    entertainment: { label: 'Entertainment', icon: 'Gamepad2', color: '#ffffff' },
    shopping: { label: 'Shopping', icon: 'ShoppingBag', color: '#cccccc' },
    bills: { label: 'Bills & Utilities', icon: 'Receipt', color: '#ffffff' },
    health: { label: 'Health', icon: 'Heart', color: '#cccccc' },
    other: { label: 'Other', icon: 'MoreHorizontal', color: '#888888' },
};
