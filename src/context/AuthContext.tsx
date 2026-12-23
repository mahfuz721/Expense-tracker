import * as Crypto from 'expo-crypto';
import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  clearSession,
  clearUserExpenses,
  getSessionUserId,
  getUsers,
  saveUsers,
  setSessionUserId,
  type PublicUser,
} from '@/lib/storage';

type SignUpPayload = {
  firstName: string;
  lastName: string;
  age?: number;
  email: string;
  password: string;
};

type AuthResult = { ok: true } | { ok: false; error: string };
type RecoverResult = { ok: true; password: string } | { ok: false; error: string };

type AuthContextType = {
  user: PublicUser | null;
  loading: boolean;
  signUp: (data: SignUpPayload) => Promise<AuthResult>;
  login: (email: string, password: string) => Promise<AuthResult>;
  recoverPassword: (
    email: string,
    firstName: string,
    lastName: string
  ) => Promise<RecoverResult>;
  logout: () => Promise<void>;
  deleteAccount: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

// shortcut: plain SHA-256 without salt for local-only learning auth; replace with a real auth backend before production
async function hashPassword(password: string) {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, password);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const userId = await getSessionUserId();
        if (userId) {
          const users = await getUsers();
          const found = users.find((u) => u.id === userId);
          if (found) {
            const { passwordHash: _, password: __, ...publicUser } = found;
            setUser(publicUser);
          }
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function signUp(data: SignUpPayload): Promise<AuthResult> {
    const normalizedEmail = data.email.trim().toLowerCase();
    const users = await getUsers();
    if (users.some((u) => u.email === normalizedEmail)) {
      return { ok: false, error: 'An account with this email already exists' };
    }

    const newUser = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      firstName: data.firstName.trim(),
      lastName: data.lastName.trim(),
      age: data.age,
      email: normalizedEmail,
      passwordHash: await hashPassword(data.password),
      password: data.password,
    };

    await saveUsers([...users, newUser]);
    await setSessionUserId(newUser.id);
    const { passwordHash: _, password: __, ...publicUser } = newUser;
    setUser(publicUser);
    return { ok: true };
  }

  async function login(email: string, password: string): Promise<AuthResult> {
    const normalizedEmail = email.trim().toLowerCase();
    const users = await getUsers();
    const passwordHash = await hashPassword(password);
    const found = users.find(
      (u) => u.email === normalizedEmail && u.passwordHash === passwordHash
    );

    if (!found) {
      return { ok: false, error: 'Wrong email or password' };
    }

    await setSessionUserId(found.id);
    const { passwordHash: _, password: __, ...publicUser } = found;
    setUser(publicUser);
    return { ok: true };
  }

  async function recoverPassword(
    email: string,
    firstName: string,
    lastName: string
  ): Promise<RecoverResult> {
    const users = await getUsers();
    const targetEmail = email.trim().toLowerCase();
    const targetFirst = firstName.trim().toLowerCase();
    const targetLast = lastName.trim().toLowerCase();

    const found = users.find(
      (u) =>
        u.email === targetEmail &&
        u.firstName?.trim().toLowerCase() === targetFirst &&
        u.lastName?.trim().toLowerCase() === targetLast
    );

    if (!found) {
      return { ok: false, error: 'No account matches those details' };
    }
    if (!found.password) {
      return {
        ok: false,
        error: 'This older account cannot be recovered. Please create a new account.',
      };
    }

    return { ok: true, password: found.password };
  }

  async function logout() {
    await clearSession();
    setUser(null);
  }

  async function deleteAccount() {
    if (!user) return;
    const users = await getUsers();
    await saveUsers(users.filter((u) => u.id !== user.id));
    await clearUserExpenses(user.id);
    await clearSession();
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, signUp, login, recoverPassword, logout, deleteAccount }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
