"use client";

import {
  DEFAULT_AUTHOR,
  DEFAULT_WHATSAPP_URL,
  normalizeBookItem,
  BOOKS,
  type BookItem,
  type BookLayoutType,
  type BookVisibility,
  type StoryPage,
} from '@/lib/books-data';

const CATALOG_STORAGE_KEY = 'petals-studio-catalog-v1';
export const CATALOG_SYNC_EVENT = 'petals-catalog-updated';

function sanitizeStringArray(arr: unknown, maxItems = 10, maxLen = 120): string[] {
  if (!Array.isArray(arr)) return [];
  return arr
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .map((item) => item.trim().slice(0, maxLen))
    .slice(0, maxItems);
}

function sanitizeStoryPages(pages: unknown): StoryPage[] {
  if (!Array.isArray(pages)) return [];
  return pages.slice(0, 60).map((page, index) => {
    const raw = (page || {}) as Partial<StoryPage>;
    const normalized: StoryPage = {
      pageNumber:
        typeof raw.pageNumber === 'number' && Number.isInteger(raw.pageNumber)
          ? Math.max(0, Math.min(500, raw.pageNumber))
          : index + 1,
      chapterTitle: String(raw.chapterTitle || `Page ${index + 1}`).slice(0, 200),
      illustrationId: String(raw.illustrationId || '').slice(0, 128),
      illustrationCaption: String(raw.illustrationCaption || '').slice(0, 400),
      text: String(raw.text || '').slice(0, 10000),
    };
    if (raw.illustrationUrl && String(raw.illustrationUrl).trim().length > 0) {
      normalized.illustrationUrl = String(raw.illustrationUrl).trim().slice(0, 1000);
    }
    return normalized;
  });
}

export function getNormalizedStarterBooks(): BookItem[] {
  return BOOKS.map((b) => normalizeBookItem(b));
}

export function generateBookSlugId(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const suffix = Math.random().toString(36).slice(2, 7);
  return `book-${base || 'story'}-${suffix}`;
}

export function readCatalogBooks(): BookItem[] {
  if (typeof window === 'undefined') {
    return getNormalizedStarterBooks();
  }
  try {
    const raw = window.localStorage.getItem(CATALOG_STORAGE_KEY);
    if (!raw) {
      const starter = getNormalizedStarterBooks();
      window.localStorage.setItem(CATALOG_STORAGE_KEY, JSON.stringify(starter));
      return starter;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return getNormalizedStarterBooks();
    }
    return parsed.map((item) => normalizeBookItem(item as BookItem));
  } catch {
    return getNormalizedStarterBooks();
  }
}

export function writeCatalogBooks(books: BookItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CATALOG_STORAGE_KEY, JSON.stringify(books));
    window.dispatchEvent(new CustomEvent(CATALOG_SYNC_EVENT, { detail: books }));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function buildValidatedBook(
  input: Partial<BookItem> & { id: string; title: string },
  existing?: BookItem
): BookItem {
  const validBookType: BookLayoutType =
    input.bookType === 'picture' || input.bookType === 'reading'
      ? input.bookType
      : 'illustrated';
  const validVisibility: BookVisibility =
    input.visibility === 'draft' || input.visibility === 'unpublished'
      ? input.visibility
      : 'published';

  const storyPages = sanitizeStoryPages(input.storyPages);
  const now = new Date().toISOString();

  return normalizeBookItem({
    id: input.id.slice(0, 128),
    title: input.title.trim().slice(0, 200) || 'Untitled Story',
    subtitle: (input.subtitle || '').trim().slice(0, 250),
    author: (input.author || DEFAULT_AUTHOR).trim().slice(0, 120) || DEFAULT_AUTHOR,
    description:
      (input.description || input.fullSynopsis || 'A PETALS Creative Studio story.')
        .trim()
        .slice(0, 600) || 'A PETALS Creative Studio story.',
    fullSynopsis: (input.fullSynopsis || input.description || '').trim().slice(0, 4000),
    excerpt: (input.excerpt || '').trim().slice(0, 1000),
    genre: (input.genre || 'Fantasy').trim().slice(0, 80) || 'Fantasy',
    ageGroup: (input.ageGroup || 'All Ages').trim().slice(0, 60) || 'All Ages',
    bookType: validBookType,
    isFree: Boolean(input.isFree),
    hasFlipbook: input.hasFlipbook !== undefined ? Boolean(input.hasFlipbook) : true,
    visibility: validVisibility,
    featured: Boolean(input.featured),
    amazonUrl: (input.amazonUrl || '').trim().slice(0, 500),
    whatsappUrl: (input.whatsappUrl || DEFAULT_WHATSAPP_URL).trim().slice(0, 500),
    coverUrl: (input.coverUrl || '').trim().slice(0, 1000),
    coverImageId: (input.coverImageId || input.id).trim().slice(0, 128),
    rating: (input.rating || '5.0').trim().slice(0, 20),
    pages: (input.pages || `${Math.max(1, storyPages.length)} Pages`).trim().slice(0, 40),
    themes: sanitizeStringArray(input.themes, 10, 120),
    categories: sanitizeStringArray(input.categories, 10, 120),
    hashtags: sanitizeStringArray(input.hashtags, 10, 120),
    storyPages,
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  });
}

export function saveCatalogBook(
  input: Partial<BookItem> & { id: string; title: string },
  mode: 'create' | 'update'
): BookItem[] {
  const current = readCatalogBooks();
  const idx = current.findIndex((b) => b.id === input.id);
  const existing = idx >= 0 ? current[idx] : undefined;
  const nextBook = buildValidatedBook(input, existing);

  let nextList: BookItem[];
  if (mode === 'create' && idx === -1) {
    nextList = [nextBook, ...current];
  } else if (idx >= 0) {
    nextList = current.map((b, i) => (i === idx ? nextBook : b));
  } else {
    nextList = [nextBook, ...current];
  }

  writeCatalogBooks(nextList);
  return nextList;
}

export function deleteCatalogBook(bookId: string): BookItem[] {
  const current = readCatalogBooks();
  const nextList = current.filter((b) => b.id !== bookId);
  writeCatalogBooks(nextList);
  return nextList;
}

export function getCatalogStorageKey(): string {
  return CATALOG_STORAGE_KEY;
}
