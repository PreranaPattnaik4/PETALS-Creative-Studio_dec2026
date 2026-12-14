"use client";

import { useCallback, useEffect, useState } from 'react';
import { FREE_BOOKS, type BookItem } from '@/lib/books-data';

const STORAGE_KEY = 'petals-my-library-v2';
const SYNC_EVENT = 'petals-library-updated';

export interface ReadingProgress {
  currentPage: number;
  totalPages: number;
  lastReadAt: string;
}

interface LibraryState {
  savedIds: string[];
  progress: Record<string, ReadingProgress>;
}

const DEFAULT_SAVED_IDS: string[] = [];

function readStoredLibrary(): LibraryState {
  if (typeof window === 'undefined') {
    return { savedIds: [], progress: {} };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial: LibraryState = {
        savedIds: DEFAULT_SAVED_IDS,
        progress: {},
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<LibraryState>;
    return {
      savedIds: Array.isArray(parsed.savedIds) ? parsed.savedIds : DEFAULT_SAVED_IDS,
      progress: parsed.progress && typeof parsed.progress === 'object' ? parsed.progress : {},
    };
  } catch {
    return { savedIds: DEFAULT_SAVED_IDS, progress: {} };
  }
}

function writeStoredLibrary(next: LibraryState) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: next }));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function useLibrary() {
  const [hydrated, setHydrated] = useState(false);
  const [state, setState] = useState<LibraryState>({ savedIds: [], progress: {} });

  useEffect(() => {
    setState(readStoredLibrary());
    setHydrated(true);

    const handleSync = (event: Event) => {
      const customEvent = event as CustomEvent<LibraryState>;
      if (customEvent.detail) {
        setState(customEvent.detail);
      } else {
        setState(readStoredLibrary());
      }
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        setState(readStoredLibrary());
      }
    };

    window.addEventListener(SYNC_EVENT, handleSync);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(SYNC_EVENT, handleSync);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const isSaved = useCallback(
    (bookId: string) => state.savedIds.includes(bookId),
    [state.savedIds]
  );

  const hasDigitalAccess = useCallback((book: BookItem): boolean => {
    if (!book.hasFlipbook) return false;
    return Boolean(book.isFree);
  }, []);

  const addBook = useCallback((bookId: string): boolean => {
    const current = readStoredLibrary();
    if (current.savedIds.includes(bookId)) {
      return false;
    }
    const nextState: LibraryState = {
      ...current,
      savedIds: [bookId, ...current.savedIds],
    };
    writeStoredLibrary(nextState);
    setState(nextState);
    return true;
  }, []);

  const toggleSave = useCallback((bookId: string): boolean => {
    const current = readStoredLibrary();
    const exists = current.savedIds.includes(bookId);
    const nextSavedIds = exists
      ? current.savedIds.filter((id) => id !== bookId)
      : [bookId, ...current.savedIds];

    const nextState: LibraryState = {
      ...current,
      savedIds: nextSavedIds,
    };
    writeStoredLibrary(nextState);
    setState(nextState);
    return !exists;
  }, []);

  const saveAllFree = useCallback((booksToSave: BookItem[] = FREE_BOOKS) => {
    const current = readStoredLibrary();
    const merged = Array.from(
      new Set([...booksToSave.map((b) => b.id), ...current.savedIds])
    );
    const nextState: LibraryState = {
      ...current,
      savedIds: merged,
    };
    writeStoredLibrary(nextState);
    setState(nextState);
  }, []);

  const updateProgress = useCallback(
    (bookId: string, currentPage: number, totalPages: number) => {
      const current = readStoredLibrary();
      const nextState: LibraryState = {
        ...current,
        progress: {
          ...current.progress,
          [bookId]: {
            currentPage,
            totalPages,
            lastReadAt: new Date().toISOString(),
          },
        },
      };
      writeStoredLibrary(nextState);
      setState(nextState);
    },
    []
  );

  return {
    hydrated,
    savedIds: state.savedIds,
    progress: state.progress,
    isSaved,
    hasDigitalAccess,
    addBook,
    toggleSave,
    saveAllFree,
    updateProgress,
  };
}
