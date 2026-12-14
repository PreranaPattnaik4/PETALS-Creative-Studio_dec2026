"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useAuth } from '@/components/AuthProvider';
import { getBookById, type BookItem } from '@/lib/books-data';

export type ShelfStatus = 'read_later' | 'currently_reading' | 'finished';

export interface LibraryEntry {
  userId: string;
  bookId: string;
  status: ShelfStatus;
  currentPage: number;
  totalPages: number;
  isPremiumEntitled: boolean;
  addedAt: string;
  lastReadAt: string;
  updatedAt: string;
}

export interface ReadingProgress {
  currentPage: number;
  totalPages: number;
  lastReadAt: string;
}

interface LibraryContextValue {
  hydrated: boolean;
  loading: boolean;
  entries: Record<string, LibraryEntry>;
  savedIds: string[];
  progress: Record<string, ReadingProgress>;
  isSaved: (bookId: string) => boolean;
  hasDigitalAccess: (book: BookItem) => boolean;
  addBook: (
    book: BookItem,
    options?: {
      onSaved?: () => void;
    }
  ) => Promise<boolean>;
  removeBook: (bookId: string) => Promise<void>;
  toggleSave: (
    bookId: string,
    bookTitle?: string,
    book?: BookItem
  ) => Promise<boolean>;
  updateStatus: (
    bookId: string,
    status: ShelfStatus,
    totalPages?: number
  ) => Promise<void>;
  updateProgress: (
    bookId: string,
    currentPage: number,
    totalPages: number
  ) => void;
  saveAllFree: (freeBooks: BookItem[]) => Promise<void>;
}

const LibraryContext = createContext<LibraryContextValue | null>(null);
const LIBRARY_SYNC_EVENT = 'petals-customer-library-updated';

function libraryStorageKey(uid: string) {
  return `petals-customer-library-v1:${uid}`;
}

function readEntriesForUser(uid: string): Record<string, LibraryEntry> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(libraryStorageKey(uid));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeEntriesForUser(uid: string, next: Record<string, LibraryEntry>) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(libraryStorageKey(uid), JSON.stringify(next));
    window.dispatchEvent(
      new CustomEvent(LIBRARY_SYNC_EVENT, { detail: { uid, entries: next } })
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function LibraryProvider({ children }: { children: React.ReactNode }) {
  const { user, authReady, openAuthDialog } = useAuth();
  const [entries, setEntries] = useState<Record<string, LibraryEntry>>({});

  const entriesRef = useRef(entries);
  entriesRef.current = entries;

  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setEntries({});
      return;
    }

    setEntries(readEntriesForUser(user.uid));

    const handleSync = (event: Event) => {
      const custom = event as CustomEvent<{
        uid: string;
        entries: Record<string, LibraryEntry>;
      }>;
      if (custom.detail?.uid === user.uid) {
        setEntries(custom.detail.entries);
      }
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === libraryStorageKey(user.uid)) {
        setEntries(readEntriesForUser(user.uid));
      }
    };

    window.addEventListener(LIBRARY_SYNC_EVENT, handleSync);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(LIBRARY_SYNC_EVENT, handleSync);
      window.removeEventListener('storage', handleStorage);
    };
  }, [authReady, user]);

  const savedIds = useMemo(() => {
    return Object.values(entries)
      .sort((a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime())
      .map((entry) => entry.bookId);
  }, [entries]);

  const progress = useMemo<Record<string, ReadingProgress>>(() => {
    const map: Record<string, ReadingProgress> = {};
    for (const [bookId, entry] of Object.entries(entries)) {
      if (entry.currentPage > 0 || entry.status !== 'read_later') {
        map[bookId] = {
          currentPage: entry.currentPage,
          totalPages: entry.totalPages,
          lastReadAt: entry.lastReadAt,
        };
      }
    }
    return map;
  }, [entries]);

  const isSaved = useCallback(
    (bookId: string) => Boolean(entries[bookId]),
    [entries]
  );

  const hasDigitalAccess = useCallback(
    (book: BookItem) => {
      if (!book.hasFlipbook) return false;
      if (book.isFree) return true;
      const entry = entries[book.id];
      return Boolean(entry?.isPremiumEntitled);
    },
    [entries]
  );

  const persistAddForUser = useCallback((uid: string, book: BookItem) => {
    const current = readEntriesForUser(uid);
    if (current[book.id]) return false;
    const now = new Date().toISOString();
    const totalPages = Math.max(1, (book.storyPages?.length || 0) + 2);
    const next: Record<string, LibraryEntry> = {
      ...current,
      [book.id]: {
        userId: uid,
        bookId: book.id,
        status: 'read_later',
        currentPage: 0,
        totalPages,
        isPremiumEntitled: false,
        addedAt: now,
        lastReadAt: now,
        updatedAt: now,
      },
    };
    writeEntriesForUser(uid, next);
    setEntries(next);
    return true;
  }, []);

  const addBook = useCallback(
    async (
      book: BookItem,
      options?: {
        onSaved?: () => void;
      }
    ): Promise<boolean> => {
      if (!user) {
        openAuthDialog({
          reason: `Sign in or create a free reader account to save "${book.title}" to My Library.`,
          onAuthenticated: async (authedUser) => {
            const added = persistAddForUser(authedUser.uid, book);
            if (added) options?.onSaved?.();
          },
        });
        return false;
      }

      const added = persistAddForUser(user.uid, book);
      if (added) options?.onSaved?.();
      return added;
    },
    [openAuthDialog, persistAddForUser, user]
  );

  const removeBook = useCallback(
    async (bookId: string) => {
      if (!user) return;
      const current = readEntriesForUser(user.uid);
      if (!current[bookId]) return;
      const { [bookId]: _removed, ...rest } = current;
      writeEntriesForUser(user.uid, rest);
      setEntries(rest);
    },
    [user]
  );

  const toggleSave = useCallback(
    async (
      bookId: string,
      _bookTitle?: string,
      book?: BookItem
    ): Promise<boolean> => {
      const resolved = book || getBookById(bookId);
      if (!user) {
        if (resolved) {
          await addBook(resolved);
        } else {
          openAuthDialog({
            reason: 'Sign in or create a free reader account to manage My Library.',
          });
        }
        return false;
      }

      if (entriesRef.current[bookId]) {
        await removeBook(bookId);
        return false;
      }

      if (resolved) {
        return persistAddForUser(user.uid, resolved);
      }
      return false;
    },
    [addBook, openAuthDialog, persistAddForUser, removeBook, user]
  );

  const updateStatus = useCallback(
    async (bookId: string, status: ShelfStatus) => {
      if (!user) return;
      const current = readEntriesForUser(user.uid);
      const existing = current[bookId];
      if (!existing) return;
      const next: Record<string, LibraryEntry> = {
        ...current,
        [bookId]: {
          ...existing,
          status,
          updatedAt: new Date().toISOString(),
        },
      };
      writeEntriesForUser(user.uid, next);
      setEntries(next);
    },
    [user]
  );

  const updateProgress = useCallback(
    (bookId: string, currentPage: number, totalPages: number) => {
      if (!user) return;
      const current = readEntriesForUser(user.uid);
      const existing = current[bookId];
      if (!existing) return;

      const safeTotal = Math.max(1, Math.min(500, Math.round(totalPages)));
      const safePage = Math.max(0, Math.min(500, Math.round(currentPage)));
      let nextStatus: ShelfStatus = existing.status;
      if (safePage + 1 >= safeTotal) {
        nextStatus = 'finished';
      } else if (safePage > 0 && existing.status === 'read_later') {
        nextStatus = 'currently_reading';
      }

      const now = new Date().toISOString();
      const next: Record<string, LibraryEntry> = {
        ...current,
        [bookId]: {
          ...existing,
          currentPage: safePage,
          totalPages: safeTotal,
          status: nextStatus,
          lastReadAt: now,
          updatedAt: now,
        },
      };
      writeEntriesForUser(user.uid, next);
      setEntries(next);
    },
    [user]
  );

  const saveAllFree = useCallback(
    async (freeBooks: BookItem[]) => {
      if (!user) {
        openAuthDialog({
          reason: 'Sign in or create a free reader account to save free PETALS books.',
          onAuthenticated: async (authedUser) => {
            for (const b of freeBooks) {
              persistAddForUser(authedUser.uid, b);
            }
          },
        });
        return;
      }
      for (const b of freeBooks) {
        persistAddForUser(user.uid, b);
      }
    },
    [openAuthDialog, persistAddForUser, user]
  );

  return (
    <LibraryContext.Provider
      value={{
        hydrated: authReady,
        loading: false,
        entries,
        savedIds,
        progress,
        isSaved,
        hasDigitalAccess,
        addBook,
        removeBook,
        toggleSave,
        updateStatus,
        updateProgress,
        saveAllFree,
      }}
    >
      {children}
    </LibraryContext.Provider>
  );
}

export function useLibraryContext() {
  const ctx = useContext(LibraryContext);
  if (!ctx) {
    throw new Error('useLibraryContext must be used inside LibraryProvider');
  }
  return ctx;
}
