export const CATEGORIES = ['Food', 'Transport', 'Bills', 'Shopping', 'Other'] as const;
export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_META: Record<
  Category,
  { emoji: string; color: string; cardBg: string }
> = {
  Food: { emoji: '🍔', color: '#f97316', cardBg: '#F5C242' },
  Transport: { emoji: '🚌', color: '#3b82f6', cardBg: '#E6DCF5' },
  Bills: { emoji: '💡', color: '#eab308', cardBg: '#BFD8EC' },
  Shopping: { emoji: '🛍️', color: '#ec4899', cardBg: '#BCE7D0' },
  Other: { emoji: '📦', color: '#64748b', cardBg: '#FAD9C1' },
};
