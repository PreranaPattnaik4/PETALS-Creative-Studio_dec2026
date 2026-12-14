"use client";

import { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Crown,
  Gift,
  Library,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { Navbar } from '@/components/Petals/Navbar';
import { Footer } from '@/components/Petals/Footer';
import { FloatingPetals } from '@/components/Petals/FloatingPetals';
import { BookCard } from '@/components/Petals/BookCard';
import { FlipbookReader } from '@/components/Petals/FlipbookReader';
import { Button } from '@/components/ui/button';
import { usePublishedBooks } from '@/hooks/use-books-catalog';
import { getBookImage, type BookItem, type BookLayoutType } from '@/lib/books-data';

export type CatalogSection =
  | 'all'
  | 'featured'
  | 'free'
  | 'premium'
  | 'picture'
  | 'illustrated'
  | 'reading';

interface BooksCatalogInnerProps {
  initialSection?: CatalogSection;
}

function BooksCatalogInner({ initialSection = 'all' }: BooksCatalogInnerProps) {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const { books, loading } = usePublishedBooks();

  const [section, setSection] = useState<CatalogSection>(initialSection);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [accessFilter, setAccessFilter] = useState<'all' | 'free' | 'premium'>(
    initialSection === 'free'
      ? 'free'
      : initialSection === 'premium'
        ? 'premium'
        : 'all'
  );
  const [bookTypeFilter, setBookTypeFilter] = useState<'all' | BookLayoutType>(
    initialSection === 'picture' ||
      initialSection === 'illustrated' ||
      initialSection === 'reading'
      ? initialSection
      : 'all'
  );
  const [ageFilter, setAgeFilter] = useState<string>('All');
  const [genreFilter, setGenreFilter] = useState<string>('All');
  const [activeFlipbook, setActiveFlipbook] = useState<BookItem | null>(null);

  useEffect(() => {
    setSearchQuery(initialQuery);
    if (initialQuery) {
      setSection('all');
      setAccessFilter('all');
      setBookTypeFilter('all');
      setAgeFilter('All');
      setGenreFilter('All');
      const el = document.getElementById('book-collection');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [initialQuery]);

  const featuredBooks = useMemo(
    () => books.filter((b) => b.featured),
    [books]
  );

  const ageGroups = useMemo(
    () => ['All', ...Array.from(new Set(books.map((b) => b.ageGroup).filter(Boolean)))],
    [books]
  );

  const genres = useMemo(
    () => ['All', ...Array.from(new Set(books.map((b) => b.genre).filter(Boolean)))],
    [books]
  );

  const sectionCounts = useMemo(
    () => ({
      all: books.length,
      featured: featuredBooks.length,
      free: books.filter((b) => b.isFree).length,
      premium: books.filter((b) => !b.isFree).length,
      picture: books.filter((b) => b.bookType === 'picture').length,
      illustrated: books.filter((b) => (b.bookType || 'illustrated') === 'illustrated').length,
      reading: books.filter((b) => b.bookType === 'reading').length,
    }),
    [books, featuredBooks.length]
  );

  const handleSectionSelect = (next: CatalogSection) => {
    setSection(next);
    if (next === 'free') {
      setAccessFilter('free');
      setBookTypeFilter('all');
    } else if (next === 'premium') {
      setAccessFilter('premium');
      setBookTypeFilter('all');
    } else if (next === 'picture' || next === 'illustrated' || next === 'reading') {
      setBookTypeFilter(next);
      setAccessFilter('all');
    } else {
      setAccessFilter('all');
      setBookTypeFilter('all');
    }
  };

  const resetAllFilters = () => {
    setSection('all');
    setSearchQuery('');
    setAccessFilter('all');
    setBookTypeFilter('all');
    setAgeFilter('All');
    setGenreFilter('All');
  };

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return books.filter((book) => {
      if (section === 'featured' && !book.featured) return false;
      if (accessFilter === 'free' && !book.isFree) return false;
      if (accessFilter === 'premium' && book.isFree) return false;
      if (bookTypeFilter !== 'all' && (book.bookType || 'illustrated') !== bookTypeFilter) {
        return false;
      }
      if (ageFilter !== 'All' && book.ageGroup !== ageFilter) return false;
      if (genreFilter !== 'All' && book.genre !== genreFilter) return false;

      if (!q) return true;
      return (
        book.title.toLowerCase().includes(q) ||
        book.subtitle.toLowerCase().includes(q) ||
        (book.author || '').toLowerCase().includes(q) ||
        book.genre.toLowerCase().includes(q) ||
        book.themes.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [books, section, accessFilter, bookTypeFilter, ageFilter, genreFilter, searchQuery]);

  const hasActiveFilters =
    section !== 'all' ||
    searchQuery.trim().length > 0 ||
    accessFilter !== 'all' ||
    bookTypeFilter !== 'all' ||
    ageFilter !== 'All' ||
    genreFilter !== 'All';

  const sectionTabs: { id: CatalogSection; label: string; count: number }[] = [
    { id: 'all', label: 'All Books', count: sectionCounts.all },
    { id: 'featured', label: 'Featured Books', count: sectionCounts.featured },
    { id: 'free', label: 'Free Books', count: sectionCounts.free },
    { id: 'premium', label: 'Premium Books', count: sectionCounts.premium },
    { id: 'picture', label: 'Picture Books', count: sectionCounts.picture },
    { id: 'illustrated', label: 'Illustrated Storybooks', count: sectionCounts.illustrated },
    { id: 'reading', label: 'Reading Books', count: sectionCounts.reading },
  ];

  return (
    <div className="min-h-screen bg-pearl-white">
      <FloatingPetals />
      <Navbar />

      <main className="relative pt-32 pb-28">
        <div className="container mx-auto px-6 md:px-12 max-w-7xl space-y-16">
          {/* Hero Section */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-morphism rounded-[3rem] p-8 md:p-14 border border-white/60 shadow-2xl text-center space-y-6 relative overflow-hidden"
          >
            <div className="absolute -top-20 -right-20 w-72 h-72 bg-rose-pink/15 blur-[100px] rounded-full pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-amber-200/30 blur-[100px] rounded-full pointer-events-none" />

            <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-rose-pink/10 text-rose-pink text-[10px] font-bold uppercase tracking-[0.3em] border border-rose-pink/20">
              <Sparkles className="w-3.5 h-3.5" /> PETALS Original Publications
            </div>

            <h1 className="font-headline text-4xl sm:text-5xl md:text-7xl text-foreground leading-tight max-w-4xl mx-auto">
              Discover Stories That <span className="italic text-rose-pink">Bloom</span>
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground font-headline italic leading-relaxed max-w-3xl mx-auto">
              Explore original PETALS Creative Studio picture books, illustrated storybooks, and enchanting fantasy reads—save favorites to your personal My Library shelf, read free digital flipbooks immediately, or order verified hard-copy editions on Amazon.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <div className="px-4 py-2 rounded-2xl bg-white/80 border border-rose-pink/15 text-xs font-bold uppercase tracking-widest text-foreground flex items-center gap-2 shadow-sm">
                <BookOpen className="w-4 h-4 text-rose-pink" /> {books.length} Published Books
              </div>
              <div className="px-4 py-2 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-bold uppercase tracking-widest text-emerald-800 flex items-center gap-2 shadow-sm">
                <Gift className="w-4 h-4 text-emerald-600" /> {sectionCounts.free} Free Digital Flipbooks
              </div>
              <div className="px-4 py-2 rounded-2xl bg-amber-50 border border-amber-200 text-xs font-bold uppercase tracking-widest text-amber-800 flex items-center gap-2 shadow-sm">
                <Crown className="w-4 h-4 text-amber-600" /> {sectionCounts.premium} Premium Editions
              </div>
              <Button
                asChild
                variant="outline"
                className="rounded-2xl border-rose-pink text-rose-pink hover:bg-rose-pink hover:text-white h-10 px-5 text-xs font-bold uppercase tracking-widest"
              >
                <Link href="/library">
                  <Library className="w-4 h-4 mr-2" /> My Library
                </Link>
              </Button>
            </div>
          </motion.section>

          {/* Featured Books Spotlight (when no conflicting search active) */}
          {featuredBooks.length > 0 && !hasActiveFilters && (
            <section className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-rose-pink text-xs font-bold uppercase tracking-[0.25em]">
                    <Sparkles className="w-4 h-4" /> Handpicked Highlights
                  </div>
                  <h2 className="font-headline text-3xl md:text-4xl text-foreground">
                    Featured Books
                  </h2>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => handleSectionSelect('featured')}
                  className="w-fit text-rose-pink hover:bg-rose-pink/10 rounded-full px-5 text-xs font-bold uppercase tracking-widest"
                >
                  Filter Featured Only ({featuredBooks.length})
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-7">
                {featuredBooks.slice(0, 4).map((book, index) => (
                  <BookCard
                    key={`featured-${book.id}`}
                    book={book}
                    index={index}
                    onOpenFlipbook={setActiveFlipbook}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Main Filterable Collection */}
          <section id="book-collection" className="space-y-8 scroll-mt-28">
            <div className="space-y-2">
              <h2 className="font-headline text-3xl md:text-4xl text-foreground">
                Browse the PETALS Collection
              </h2>
              <p className="font-headline italic text-lg text-muted-foreground">
                Filter by collection, format, age group, or genre to find the perfect story.
              </p>
            </div>

            {/* Section Pills */}
            <div className="flex flex-wrap gap-2">
              {sectionTabs.map((tab) => {
                const active = section === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleSectionSelect(tab.id)}
                    className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all border ${
                      active
                        ? 'bg-rose-pink text-white border-rose-pink shadow-md shadow-rose-pink/20'
                        : 'bg-white/80 text-foreground/80 border-rose-pink/20 hover:border-rose-pink hover:text-rose-pink'
                    }`}
                  >
                    {tab.label} ({tab.count})
                  </button>
                );
              })}
            </div>

            {/* Search & Detailed Filters Bar */}
            <div className="p-5 rounded-[2rem] bg-white/75 backdrop-blur-md border border-rose-pink/15 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-center">
              <div className="relative sm:col-span-2 lg:col-span-1">
                <Search className="w-4 h-4 text-rose-pink/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search book title..."
                  aria-label="Search by book title"
                  className="w-full h-10 pl-10 pr-8 rounded-full bg-white border border-rose-pink/20 focus:border-rose-pink focus:outline-none focus:ring-2 focus:ring-rose-pink/20 text-sm text-foreground"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-rose-pink"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <select
                aria-label="Filter by Free or Premium"
                value={accessFilter}
                onChange={(e) => {
                  const val = e.target.value as 'all' | 'free' | 'premium';
                  setAccessFilter(val);
                  if (section === 'free' || section === 'premium') setSection('all');
                }}
                className="h-10 px-4 rounded-full bg-white border border-rose-pink/20 text-xs font-bold uppercase tracking-wider text-foreground focus:border-rose-pink focus:outline-none"
              >
                <option value="all">Access: All Editions</option>
                <option value="free">Free Books Only</option>
                <option value="premium">Premium Books Only</option>
              </select>

              <select
                aria-label="Filter by Book Type"
                value={bookTypeFilter}
                onChange={(e) => {
                  const val = e.target.value as 'all' | BookLayoutType;
                  setBookTypeFilter(val);
                  if (
                    section === 'picture' ||
                    section === 'illustrated' ||
                    section === 'reading'
                  ) {
                    setSection('all');
                  }
                }}
                className="h-10 px-4 rounded-full bg-white border border-rose-pink/20 text-xs font-bold uppercase tracking-wider text-foreground focus:border-rose-pink focus:outline-none"
              >
                <option value="all">Type: All Formats</option>
                <option value="illustrated">Illustrated Storybooks</option>
                <option value="picture">Picture Books</option>
                <option value="reading">Reading Books</option>
              </select>

              <select
                aria-label="Filter by Age Group"
                value={ageFilter}
                onChange={(e) => setAgeFilter(e.target.value)}
                className="h-10 px-4 rounded-full bg-white border border-rose-pink/20 text-xs font-bold uppercase tracking-wider text-foreground focus:border-rose-pink focus:outline-none"
              >
                {ageGroups.map((age) => (
                  <option key={age} value={age}>
                    {age === 'All' ? 'Age: All Groups' : age}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-2">
                <select
                  aria-label="Filter by Genre"
                  value={genreFilter}
                  onChange={(e) => setGenreFilter(e.target.value)}
                  className="flex-1 h-10 px-4 rounded-full bg-white border border-rose-pink/20 text-xs font-bold uppercase tracking-wider text-foreground focus:border-rose-pink focus:outline-none"
                >
                  {genres.map((genre) => (
                    <option key={genre} value={genre}>
                      {genre === 'All' ? 'Genre: All' : genre}
                    </option>
                  ))}
                </select>
                {hasActiveFilters && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={resetAllFilters}
                    className="h-10 px-3 rounded-full text-rose-pink hover:bg-rose-pink/10 text-xs font-bold uppercase"
                  >
                    Reset
                  </Button>
                )}
              </div>
            </div>

            {/* Grid Results */}
            {loading && books.length === 0 ? (
              <div className="py-16 text-center font-headline italic text-xl text-rose-pink">
                Loading PETALS Publications...
              </div>
            ) : filteredBooks.length === 0 ? (
              <div className="glass-morphism rounded-[2.5rem] p-12 text-center space-y-4 max-w-xl mx-auto">
                <p className="font-headline text-2xl text-foreground">
                  No matching published books found
                </p>
                <p className="font-headline italic text-muted-foreground">
                  Try adjusting your search or resetting filters to view all published PETALS stories.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={resetAllFilters}
                  className="rounded-full border-rose-pink text-rose-pink hover:bg-rose-pink hover:text-white text-xs font-bold uppercase tracking-widest"
                >
                  Show All Published Books
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-7">
                {filteredBooks.map((book, index) => (
                  <BookCard
                    key={book.id}
                    book={book}
                    index={index}
                    onOpenFlipbook={setActiveFlipbook}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      {activeFlipbook && (
        <FlipbookReader
          book={activeFlipbook}
          coverUrl={
            getBookImage(
              activeFlipbook.coverImageId || activeFlipbook.id,
              activeFlipbook.coverUrl
            ).imageUrl
          }
          open={Boolean(activeFlipbook)}
          onOpenChange={(isOpen) => {
            if (!isOpen) setActiveFlipbook(null);
          }}
        />
      )}

      <Footer />
    </div>
  );
}

export function BooksCatalogClient({
  initialSection = 'all',
}: {
  initialSection?: CatalogSection;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-pearl-white flex items-center justify-center font-headline italic text-xl text-rose-pink">
          Opening the PETALS Book Collection...
        </div>
      }
    >
      <BooksCatalogInner initialSection={initialSection} />
    </Suspense>
  );
}
