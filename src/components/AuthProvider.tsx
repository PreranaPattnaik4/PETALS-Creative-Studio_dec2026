"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { CustomerAuthDialog } from '@/components/Petals/CustomerAuthDialog';

export const FOUNDER_EMAIL = 'preranapattnaik4@gmail.com';

export interface LocalUser {
  uid: string;
  email: string;
  displayName: string;
}

interface StoredAccount {
  uid: string;
  email: string;
  displayName: string;
  passwordHash: string;
  createdAt: string;
}

const ACCOUNTS_KEY = 'petals-customer-accounts-v1';
const SESSION_KEY = 'petals-active-session-v1';

async function hashPassword(password: string): Promise<string> {
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(password);
    const digest = await window.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return btoa(password);
}

function readAccounts(): StoredAccount[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAccounts(accounts: StoredAccount[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage quota errors
  }
}

function readSession(): LocalUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LocalUser>;
    if (parsed.uid && parsed.email) {
      return {
        uid: parsed.uid,
        email: parsed.email,
        displayName: parsed.displayName || parsed.email.split('@')[0] || 'Reader',
      };
    }
    return null;
  } catch {
    return null;
  }
}

function writeSession(user: LocalUser | null) {
  if (typeof window === 'undefined') return;
  try {
    if (!user) {
      window.localStorage.removeItem(SESSION_KEY);
    } else {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export interface AuthContextValue {
  user: LocalUser | null;
  authReady: boolean;
  isFounder: boolean;
  openAuthDialog: (options?: {
    reason?: string;
    defaultMode?: 'signin' | 'register';
    onAuthenticated?: (user: LocalUser) => Promise<void> | void;
  }) => void;
  closeAuthDialog: () => void;
  signInWithEmail: (email: string, password: string) => Promise<LocalUser>;
  registerWithEmail: (
    name: string,
    email: string,
    password: string
  ) => Promise<LocalUser>;
  logOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<LocalUser | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [authDialogReason, setAuthDialogReason] = useState('');
  const [authDialogDefaultMode, setAuthDialogDefaultMode] = useState<
    'signin' | 'register'
  >('signin');

  const pendingActionRef = useRef<((u: LocalUser) => Promise<void> | void) | null>(
    null
  );

  useEffect(() => {
    setUser(readSession());
    setAuthReady(true);

    const handleStorage = (e: StorageEvent) => {
      if (e.key === SESSION_KEY) {
        setUser(readSession());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const isFounder = Boolean(
    user && user.email.toLowerCase() === FOUNDER_EMAIL
  );

  const runPending = useCallback(async (authed: LocalUser) => {
    const action = pendingActionRef.current;
    if (action) {
      pendingActionRef.current = null;
      await action(authed);
    }
  }, []);

  const openAuthDialog = useCallback(
    (options?: {
      reason?: string;
      defaultMode?: 'signin' | 'register';
      onAuthenticated?: (user: LocalUser) => Promise<void> | void;
    }) => {
      setAuthDialogReason(options?.reason || '');
      setAuthDialogDefaultMode(options?.defaultMode || 'signin');
      pendingActionRef.current = options?.onAuthenticated || null;
      setAuthDialogOpen(true);
    },
    []
  );

  const closeAuthDialog = useCallback(() => {
    setAuthDialogOpen(false);
    pendingActionRef.current = null;
  }, []);

  const signInWithEmail = useCallback(
    async (email: string, password: string): Promise<LocalUser> => {
      const normalizedEmail = email.trim().toLowerCase();
      const accounts = readAccounts();
      const found = accounts.find((a) => a.email === normalizedEmail);
      if (!found) {
        throw new Error('No account found with that email. Create an account first.');
      }
      const pwdHash = await hashPassword(password);
      if (found.passwordHash !== pwdHash) {
        throw new Error('Incorrect password. Please try again.');
      }

      const nextUser: LocalUser = {
        uid: found.uid,
        email: found.email,
        displayName: found.displayName,
      };
      writeSession(nextUser);
      setUser(nextUser);
      setAuthDialogOpen(false);
      await runPending(nextUser);
      return nextUser;
    },
    [runPending]
  );

  const registerWithEmail = useCallback(
    async (
      name: string,
      email: string,
      password: string
    ): Promise<LocalUser> => {
      const normalizedEmail = email.trim().toLowerCase();
      const accounts = readAccounts();
      if (accounts.some((a) => a.email === normalizedEmail)) {
        throw new Error('An account already exists with that email. Please sign in instead.');
      }
      if (password.length < 6) {
        throw new Error('Please choose a password with at least 6 characters.');
      }

      const uid =
        typeof window !== 'undefined' && window.crypto?.randomUUID
          ? window.crypto.randomUUID().replace(/-/g, '')
          : `reader_${Date.now()}`;
      const displayName =
        name.trim().slice(0, 120) || normalizedEmail.split('@')[0] || 'Reader';
      const passwordHash = await hashPassword(password);

      const newAccount: StoredAccount = {
        uid,
        email: normalizedEmail,
        displayName,
        passwordHash,
        createdAt: new Date().toISOString(),
      };
      writeAccounts([...accounts, newAccount]);

      const nextUser: LocalUser = {
        uid,
        email: normalizedEmail,
        displayName,
      };
      writeSession(nextUser);
      setUser(nextUser);
      setAuthDialogOpen(false);
      await runPending(nextUser);
      return nextUser;
    },
    [runPending]
  );

  const logOut = useCallback(async () => {
    pendingActionRef.current = null;
    writeSession(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        isFounder,
        openAuthDialog,
        closeAuthDialog,
        signInWithEmail,
        registerWithEmail,
        logOut,
      }}
    >
      {children}
      <CustomerAuthDialog
        open={authDialogOpen}
        onOpenChange={(next) => {
          if (!next) closeAuthDialog();
          else setAuthDialogOpen(true);
        }}
        reason={authDialogReason}
        defaultMode={authDialogDefaultMode}
      />
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
