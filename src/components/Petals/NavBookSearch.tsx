"use client";

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, BookOpen, Search, Sparkles, X } from 'lucide-react';
import { getBookImage } from '@/lib/books-data';
import { usePublishedBooks } from '@/hooks/use-books-catalog';
import { cn } from '@/lib/utils';

interface NavBookSearchProps {
  onNavigate?: () => void;
  className?: string;
  inputRef?: React.RefObject<HTMLInputElement | null>;
  align?: 'left' | 'right';
}

export function NavBookSearch({
  onNavigate,
  className,
  inputRef: externalInputRef,
  align = 'right',
}: NavBookSearchProps) {
  const router = useRouter();
  const { books } = usePublishedBooks();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const internalInputRef = useRef<HTMLInputElement>(null);
  const resolvedInputRef = externalInputRef ?? internalInputRef;

  const genres = useMemo(
    () => Array.from(new Set(books.map((book) => book.genre))),
    [books]
  );

  const trimmedQuery = query.trim();
  const matches = useMemo(() => {
    if (!trimmedQuery) return [];
    const q = trimmedQuery.toLowerCase();
    return books.filter(
      (book) =>
        book.title.toLowerCase().includes(q) ||
        book.genre.toLowerCase().includes(q) ||
        book.subtitle.toLowerCase().includes(q) ||
        (book.author || '').toLowerCase().includes(q)
    );
  }, [books, trimmedQuery]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        resolvedInputRef.current?.blur();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [resolvedInputRef]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = trimmedQuery
      ? `/books?q=${encodeURIComponent(trimmedQuery)}`
      : '/books';
    setOpen(false);
    onNavigate?.();
    router.push(target);
  };

  const handleSelectBook = () => {
    setOpen(false);
    setQuery('');
    onNavigate?.();
  };

  const handleClear = () => {
    setQuery('');
    resolvedInputRef.current?.focus();
  };

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      <form onSubmit={handleSubmit} role="search" className="relative flex items-center">
        <Search className="w-3.5 h-3.5 text-rose-pink/70 absolute left-3.5 pointer-events-none" />
        <input
          ref={resolvedInputRef}
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!open) setOpen(true);
          }}
          placeholder="Search title or genre..."
          aria-label="Search books by title or genre"
          className="w-full h-9 pl-9 pr-8 rounded-full bg-white/80 hover:bg-white focus:bg-white border border-rose-pink/20 focus:border-rose-pink focus:outline-none focus:ring-2 focus:ring-rose-pink/20 text-xs text-foreground placeholder:text-muted-foreground/75 transition-all shadow-sm"
        />
        {query && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search"
            className="absolute right-2.5 p-0.5 rounded-full text-muted-foreground hover:text-rose-pink hover:bg-rose-pink/10 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </form>

      {open && (
        <div
          className={cn(
            'absolute top-full mt-2.5 w-full min-w-[290px] sm:w-[360px] rounded-3xl bg-white/95 backdrop-blur-xl border border-rose-pink/20 shadow-2xl p-3 z-50 text-left',
            align === 'right' ? 'right-0' : 'left-0'
          )}
        >
          {!trimmedQuery ? (
            <div className="space-y-3 p-1.5">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-rose-pink">
                <Sparkles className="w-3 h-3" /> Search by Title or Genre
              </div>
              <div className="flex flex-wrap gap-1.5">
                {genres.map((genre) => (
                  <button
                    key={genre}
                    type="button"
                    onClick={() => {
                      setQuery(genre);
                      resolvedInputRef.current?.focus();
                    }}
                    className="px-2.5 py-1 rounded-full bg-rose-pink/10 hover:bg-rose-pink text-rose-pink hover:text-white text-[10px] font-bold uppercase tracking-wider transition-colors"
                  >
                    {genre}
                  </button>
                ))}
              </div>
              <Link
                href="/books"
                onClick={() => {
                  setOpen(false);
                  onNavigate?.();
                }}
                className="flex items-center justify-between pt-2 border-t border-rose-pink/10 text-[11px] font-bold uppercase tracking-widest text-rose-pink hover:underline"
              >
                <span>Browse All {books.length} Books</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : matches.length > 0 ? (
            <div className="space-y-2">
              <div className="px-2 pt-1 flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                <span>
                  {matches.length} {matches.length === 1 ? 'Book' : 'Books'} Found
                </span>
                <span className="text-rose-pink">Title &amp; Genre Match</span>
              </div>

              <div className="max-h-72 overflow-y-auto space-y-1 pr-0.5">
                {matches.slice(0, 6).map((book) => {
                  const cover = getBookImage(book.coverImageId || book.id, book.coverUrl);
                  return (
                    <Link
                      key={book.id}
                      href={`/books/${book.id}`}
                      onClick={handleSelectBook}
                      className="flex items-center gap-3 p-2 rounded-2xl hover:bg-rose-pink/10 transition-colors group"
                    >
                      <div className="relative w-10 h-14 rounded-lg overflow-hidden shrink-0 border border-rose-pink/15 shadow-sm bg-rose-pink/5">
                        {cover.imageUrl && (
                          <Image
                            src={cover.imageUrl}
                            alt={book.title}
                            fill
                            unoptimized={Boolean(book.coverUrl)}
                            className="object-cover"
                          />
                        )}
                      </div>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <p className="font-headline text-sm font-bold text-foreground group-hover:text-rose-pink truncate">
                          {book.title}
                        </p>
                        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider">
                          <span className="text-rose-pink">{book.genre}</span>
                          <span className="text-muted-foreground/60">•</span>
                          <span
                            className={
                              book.isFree ? 'text-emerald-700' : 'text-amber-700'
                            }
                          >
                            {book.isFree ? 'Free' : 'Premium'}
                          </span>
                        </div>
                      </div>
                      <BookOpen className="w-3.5 h-3.5 text-rose-pink/50 group-hover:text-rose-pink shrink-0" />
                    </Link>
                  );
                })}
              </div>

              <Link
                href={`/books?q=${encodeURIComponent(trimmedQuery)}`}
                onClick={() => {
                  setOpen(false);
                  onNavigate?.();
                }}
                className="flex items-center justify-between px-2 pt-2 pb-1 border-t border-rose-pink/10 text-[11px] font-bold uppercase tracking-widest text-rose-pink hover:underline"
              >
                <span>View All Results in Books</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <div className="p-3 text-center space-y-3">
              <p className="font-headline italic text-sm text-muted-foreground">
                No books found matching &ldquo;{trimmedQuery}&rdquo;.
              </p>
              <div className="flex flex-wrap justify-center gap-1.5">
                {genres.slice(0, 4).map((genre) => (
                  <button
                    key={genre}
                    type="button"
                    onClick={() => setQuery(genre)}
                    className="px-2.5 py-1 rounded-full bg-rose-pink/10 hover:bg-rose-pink text-rose-pink hover:text-white text-[10px] font-bold uppercase tracking-wider transition-colors"
                  >
                    {genre}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
