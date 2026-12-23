import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Category } from './schemas';

export type StoredUser = {
  id: string;
  firstName: string;
  lastName: string;
  age?: number;
  email: string;
  passwordHash: string;
  // shortcut: plaintext stored only so local Forgot Password can display it; replace with email reset tokens in production
  password?: string;
};

export type PublicUser = Omit<StoredUser, 'passwordHash' | 'password'>;

export type Expense = {
  id: string;
  amount: number;
  category: Category;
  note: string;
  date: string; // ISO date string
};

const USERS_KEY = 'users';
const SESSION_KEY = 'session';
const expensesKey = (userId: string) => `expenses:${userId}`;

// --- Users & Session ---

export async function getUsers(): Promise<StoredUser[]> {
  const raw = await AsyncStorage.getItem(USERS_KEY);
  return raw ? JSON.parse(raw) : [];
}

export async function saveUsers(users: StoredUser[]): Promise<void> {
  await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export async function getSessionUserId(): Promise<string | null> {
  return AsyncStorage.getItem(SESSION_KEY);
}

export async function setSessionUserId(userId: string): Promise<void> {
  await AsyncStorage.setItem(SESSION_KEY, userId);
}

export async function clearSession(): Promise<void> {
  await AsyncStorage.removeItem(SESSION_KEY);
}

// --- Expenses (stored per user) ---

export async function getExpenses(userId: string): Promise<Expense[]> {
  const raw = await AsyncStorage.getItem(expensesKey(userId));
  return raw ? JSON.parse(raw) : [];
}

export async function addExpense(
  userId: string,
  item: { amount: number; category: Category; note?: string }
): Promise<Expense> {
  const existing = await getExpenses(userId);
  const created: Expense = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    amount: item.amount,
    category: item.category,
    note: item.note ?? '',
    date: new Date().toISOString(),
  };
  await AsyncStorage.setItem(expensesKey(userId), JSON.stringify([created, ...existing]));
  return created;
}

export async function deleteExpense(userId: string, expenseId: string): Promise<Expense[]> {
  const updated = (await getExpenses(userId)).filter((e) => e.id !== expenseId);
  await AsyncStorage.setItem(expensesKey(userId), JSON.stringify(updated));
  return updated;
}

export async function clearUserExpenses(userId: string): Promise<void> {
  await AsyncStorage.removeItem(expensesKey(userId));
}
