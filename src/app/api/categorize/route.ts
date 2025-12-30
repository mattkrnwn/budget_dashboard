import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { Category } from '@/lib/types';

const VALID_CATEGORIES: Category[] = ['food', 'transport', 'entertainment', 'shopping', 'bills', 'health', 'other'];

// Only initialize OpenAI if API key is available
const openai = process.env.OPENAI_API_KEY 
    ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    : null;

// Brand/keyword database for fast matching (performance optimization)
const BRAND_MAPPINGS: Record<string, Category> = {
    // Food & Dining
    'starbucks': 'food', 'mcdonalds': 'food', 'mcdonald': 'food', 'chipotle': 'food',
    'shake shack': 'food', 'shakeshack': 'food', 'five guys': 'food', 'fiveguys': 'food',
    'subway': 'food', 'wendys': 'food', 'wendy': 'food', 'burger king': 'food',
    'taco bell': 'food', 'tacobell': 'food', 'pizza hut': 'food', 'pizzahut': 'food',
    'dominos': 'food', 'domino': 'food', 'papa johns': 'food', 'kfc': 'food',
    'chick-fil-a': 'food', 'chickfila': 'food', 'popeyes': 'food', 'dunkin': 'food',
    'panera': 'food', 'sweetgreen': 'food', 'cava': 'food', 'panda express': 'food',
    'whole foods': 'food', 'wholefoods': 'food', 'trader joe': 'food', 'traderjoe': 'food',

    // Transport
    'uber': 'transport', 'lyft': 'transport', 'taxi': 'transport', 'cab': 'transport',
    'gas': 'transport', 'shell': 'transport', 'chevron': 'transport',

    // Entertainment
    'netflix': 'entertainment', 'spotify': 'entertainment', 'hulu': 'entertainment',
    'disney+': 'entertainment', 'disney plus': 'entertainment',

    // Shopping
    'amazon': 'shopping', 'target': 'shopping', 'walmart': 'shopping', 'best buy': 'shopping',
    'h&m': 'shopping', 'hm': 'shopping', 'zara': 'shopping', 'uniqlo': 'shopping',

    // Bills
    'rent': 'bills', 'mortgage': 'bills', 'electric': 'bills', 'utility': 'bills',

    // Health
    'cvs': 'health', 'walgreens': 'health', 'pharmacy': 'health', 'gym': 'health',
};

async function classifyWithOpenAI(description: string): Promise<Category | null> {
    // Skip if OpenAI is not configured
    if (!openai) {
        return null;
    }
    
    try {
        const response = await openai.chat.completions.create({
            model: 'gpt-3.5-turbo',
            messages: [
                {
                    role: 'system',
                    content: `You are an expense categorization assistant. Categorize the given expense description into exactly one of these categories: ${VALID_CATEGORIES.join(', ')}. Respond with only the category name, nothing else. If you are unsure, respond with 'other'.`,
                },
                {
                    role: 'user',
                    content: description,
                },
            ],
            max_tokens: 10,
            temperature: 0,
        });

        const rawCategory = response.choices[0]?.message?.content?.trim().toLowerCase();

        if (VALID_CATEGORIES.includes(rawCategory as Category)) {
            return rawCategory as Category;
        }

        return null;
    } catch (error) {
        console.error('OpenAI API error:', error);
        return null;
    }
}

function brandMatchCategorize(description: string): Category {
    const desc = description.toLowerCase().trim();
    for (const [brand, category] of Object.entries(BRAND_MAPPINGS)) {
        if (desc.includes(brand)) {
            return category;
        }
    }
    return 'other';
}

export async function POST(request: NextRequest) {
    try {
        const { description } = await request.json();

        if (!description || typeof description !== 'string') {
            return NextResponse.json(
                { error: 'Description is required' },
                { status: 400 }
            );
        }

        // Fast check for known brands
        const brandMatch = brandMatchCategorize(description);
        if (brandMatch !== 'other') {
            return NextResponse.json({
                category: brandMatch,
                source: 'brand-match',
            });
        }

        // High fidelity categorization with OpenAI
        const openAICategory = await classifyWithOpenAI(description);
        if (openAICategory) {
            return NextResponse.json({
                category: openAICategory,
                source: 'openai',
            });
        }

        // Final fallback
        return NextResponse.json({
            category: 'other',
            source: 'fallback',
        });
    } catch (error) {
        console.error('Categorization error:', error);
        return NextResponse.json({
            category: 'other',
            source: 'error-fallback',
        });
    }
}
