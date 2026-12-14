"use client";

import { useEffect, useMemo, useState } from 'react';
import {
  CATALOG_SYNC_EVENT,
  getCatalogStorageKey,
  getNormalizedStarterBooks,
  readCatalogBooks,
} from '@/lib/books-storage';
import type { BookItem } from '@/lib/books-data';

export function usePublishedBooks() {
  const [allBooks, setAllBooks] = useState<BookItem[]>(() =>
    getNormalizedStarterBooks()
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setAllBooks(readCatalogBooks());
    setLoading(false);

    const handleSync = (event: Event) => {
      const custom = event as CustomEvent<BookItem[]>;
      if (Array.isArray(custom.detail)) {
        setAllBooks(custom.detail);
      } else {
        setAllBooks(readCatalogBooks());
      }
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === getCatalogStorageKey()) {
        setAllBooks(readCatalogBooks());
      }
    };

    window.addEventListener(CATALOG_SYNC_EVENT, handleSync);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(CATALOG_SYNC_EVENT, handleSync);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const books = useMemo(
    () =>
      allBooks.filter((b) => (b.visibility || 'published') === 'published'),
    [allBooks]
  );

  return {
    books,
    loading,
  };
}

export function usePublishedBook(
  bookId: string,
  initialBook?: BookItem | null
) {
  const { books, loading } = usePublishedBooks();
  const book = useMemo(
    () => books.find((b) => b.id === bookId) || (loading ? initialBook || null : null),
    [bookId, books, initialBook, loading]
  );

  return { book, loading };
}
