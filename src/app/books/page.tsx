"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Navbar } from "@/components/Petals/Navbar";
import { Footer } from "@/components/Petals/Footer";
import { FloatingPetals } from "@/components/Petals/FloatingPetals";
import { FinalCTA } from "@/components/Petals/FinalCTA";
import { BookShareButton } from "@/components/Petals/BookShareButton";
import { SaveToLibraryButton } from "@/components/Petals/SaveToLibraryButton";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { BOOKS, FREE_BOOKS, PREMIUM_BOOKS, getBookImage, hasVerifiedAmazonUrl } from "@/lib/books-data";
import { motion } from "framer-motion";
import { 
  ShoppingBag, 
  Star, 
  BookOpen, 
  ArrowRight,
  Waves,
  Moon,
  Flower,
  Sparkles,
  Gem,
  Gift,
  Library,
  Search,
  X,
  Crown
} from "lucide-react";

const ButterflyIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M12 12c-3-6-8-4-8 1s4 4 8-1zm0 0c3-6 8-4 8 1s-4 4-8-1z" />
    <path d="M12 12c-3 6-8 4-8-1s4-4 8 1zm0 0c3 6 8 4 8-1s-4 4-8 1z" />
    <path d="M12 8v8" />
  </svg>
);

const featureCards = [
  { icon: Waves, text: "Ocean Fantasy Adventure" },
  { icon: Moon, text: "Powerful Female Characters" },
  { icon: Flower, text: "Sisterhood & Family Bonds" },
  { icon: Sparkles, text: "Magic, Mystery & Destiny" },
  { icon: ButterflyIcon, text: "Beautiful Fantasy World" },
  { icon: Gem, text: "Themes of Healing & Forgiveness" },
];

function BooksContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [filter, setFilter] = useState<'all' | 'free'>('all');
  const [selectedGenre, setSelectedGenre] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState(initialQuery);

  useEffect(() => {
    setSearchQuery(initialQuery);
    if (initialQuery) {
      setFilter('all');
      setSelectedGenre('All');
      const section = document.getElementById('book-collection');
      if (section) {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, [initialQuery]);

  const genres = useMemo(
    () => ['All', ...Array.from(new Set(BOOKS.map((book) => book.genre)))],
    []
  );

  const displayedBooks = useMemo(() => {
    const base = filter === 'free' ? FREE_BOOKS : BOOKS;
    const q = searchQuery.trim().toLowerCase();
    return base.filter((book) => {
      const matchesGenre = selectedGenre === 'All' || book.genre === selectedGenre;
      if (!matchesGenre) return false;
      if (!q) return true;
      return (
        book.title.toLowerCase().includes(q) ||
        book.genre.toLowerCase().includes(q) ||
        book.subtitle.toLowerCase().includes(q) ||
        book.themes.some((theme) => theme.toLowerCase().includes(q))
      );
    });
  }, [filter, selectedGenre, searchQuery]);

  return (
    <div className="min-h-screen bg-pearl-white">
      <FloatingPetals />
      <Navbar />

      <main className="relative">
        {/* Cinematic Hero Section */}
        <div className="pt-20">
          <FinalCTA />
        </div>

        {/* Feature Grid */}
        <section className="py-24 bg-white/50 backdrop-blur-sm border-y border-rose-pink/10">
          <div className="container mx-auto px-12">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8">
              {featureCards.map((feature, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="flex flex-col items-center text-center space-y-4 p-6 rounded-3xl bg-white/40 border border-white/20 shadow-sm hover:shadow-md transition-shadow"
                >
                  <feature.icon className="w-10 h-10 text-rose-pink stroke-[1.5]" />
                  <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground leading-tight">
                    {feature.text}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Premium Books Section (right before Featured Tale) */}
        <section className="py-20 relative overflow-hidden bg-gradient-to-b from-amber-50/40 via-white/60 to-white/30 border-b border-rose-pink/10">
          <div className="container mx-auto px-6 md:px-12">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
              <div className="space-y-3 max-w-2xl">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-100/90 text-amber-800 text-[10px] font-bold uppercase tracking-[0.25em] border border-amber-300/60">
                  <Crown className="w-3.5 h-3.5" /> Premium Books Collection
                </div>
                <h2 className="font-headline text-4xl md:text-5xl text-foreground leading-tight">
                  Collector <span className="italic text-rose-pink">Premium Books</span>
                </h2>
                <p className="text-lg text-muted-foreground font-headline italic">
                  Keepsake children&apos;s treasuries, inspirational editions, and sweeping fantasy adventures crafted by PETALS Creative Studio.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  asChild
                  className="bg-amber-600 text-white hover:bg-amber-700 rounded-full px-7 h-12 text-xs font-bold uppercase tracking-widest shadow-lg shadow-amber-600/20"
                >
                  <Link href="/premium-books">
                    <Crown className="mr-2 w-4 h-4" /> Explore Premium Books Page <ArrowRight className="ml-2 w-4 h-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="rounded-full px-6 h-12 border-rose-pink/30 text-rose-pink hover:bg-rose-pink hover:text-white text-xs font-bold uppercase tracking-widest"
                >
                  <Link href="/library">
                    <Library className="mr-2 w-4 h-4" /> My Library
                  </Link>
                </Button>
              </div>
            </div>

            {/* Single Featured Collector Premium Book Card */}
            {PREMIUM_BOOKS[0] && (() => {
              const book = PREMIUM_BOOKS[0];
              const bookImg = getBookImage(book.id, book.coverUrl);
              const amazonAvailable = hasVerifiedAmazonUrl(book.amazonUrl);
              return (
                <motion.div
                  key={`premium-${book.id}`}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                  className="group bg-white/80 backdrop-blur-md rounded-[2.5rem] p-6 md:p-8 border border-amber-200/80 shadow-xl hover:shadow-2xl transition-all duration-500 grid grid-cols-1 md:grid-cols-12 gap-8 items-center"
                >
                  <Link
                    href={`/books/${book.id}`}
                    className="md:col-span-5 lg:col-span-4 relative aspect-[3/4] w-full max-w-[320px] mx-auto rounded-2xl overflow-hidden shadow-lg group-hover:scale-[1.02] transition-transform duration-500 block"
                  >
                    {bookImg.imageUrl && (
                      <Image
                        src={bookImg.imageUrl}
                        alt={book.title}
                        fill
                        className="object-cover"
                        data-ai-hint={bookImg.imageHint}
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent" />
                    <span className="absolute top-3 left-3 px-3.5 py-1.5 rounded-full bg-amber-500/95 text-white text-[10px] font-bold uppercase tracking-widest shadow-sm flex items-center gap-1">
                      <Crown className="w-3 h-3" /> Premium Edition
                    </span>
                    <span className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-wider">
                      {book.ageGroup}
                    </span>
                  </Link>

                  <div className="md:col-span-7 lg:col-span-8 space-y-5 flex flex-col">
                    <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-bold uppercase tracking-widest text-rose-pink">
                      <span>{book.genre} • {book.pages}</span>
                      <div className="flex items-center gap-1.5 text-fairy-gold">
                        <Star className="w-4 h-4 fill-current" />
                        <span className="text-muted-foreground">{book.rating} Rating</span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Link href={`/books/${book.id}`} className="block">
                        <h3 className="font-headline text-3xl md:text-4xl leading-tight group-hover:text-rose-pink transition-colors text-foreground">
                          {book.title}
                        </h3>
                      </Link>
                      <p className="text-lg font-headline italic text-rose-pink/85">
                        {book.subtitle}
                      </p>
                    </div>

                    <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
                      {book.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <SaveToLibraryButton
                        bookId={book.id}
                        bookTitle={book.title}
                        mode="add"
                        variant="default"
                        className="rounded-xl shadow-md h-11 px-6 text-xs font-bold uppercase tracking-wider"
                      />
                      <Button
                        asChild
                        variant="outline"
                        className="rounded-xl border-amber-500/50 text-amber-800 hover:bg-amber-50 h-11 px-5 text-xs font-bold uppercase tracking-wider"
                      >
                        <Link href={`/books/${book.id}`}>
                          Book Details <ArrowRight className="ml-1.5 w-3.5 h-3.5" />
                        </Link>
                      </Button>
                      <BookShareButton
                        book={book}
                        imageUrl={bookImg.imageUrl}
                        variant="icon"
                        className="h-11 w-11 shrink-0"
                      />
                      {amazonAvailable && (
                        <Button
                          asChild
                          variant="outline"
                          size="icon"
                          aria-label={`Order ${book.title} on Amazon`}
                          className="h-11 w-11 shrink-0 border-fairy-gold/50 text-amber-800 hover:bg-fairy-gold/10 rounded-xl"
                        >
                          <a href={book.amazonUrl} target="_blank" rel="noopener noreferrer">
                            <ShoppingBag className="w-4 h-4" />
                          </a>
                        </Button>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })()}

            {/* Below Tag Message: Free Books for Our Littles */}
            <div className="mt-12 relative overflow-hidden rounded-[2.5rem] bg-gradient-to-r from-[#3B2314] via-[#4A2C1A] to-[#2C1810] p-7 md:p-11 border-2 border-amber-300/70 shadow-2xl shadow-[#2C1810]/30 flex flex-col xl:flex-row items-center justify-between gap-7">
              <div className="absolute -top-14 -right-14 w-64 h-64 rounded-full bg-amber-400/15 blur-3xl pointer-events-none" />
              <div className="relative z-10 flex flex-col items-center xl:items-start text-center xl:text-left gap-3.5">
                <span className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-amber-300 text-[#2C1810] text-sm md:text-base font-extrabold uppercase tracking-[0.2em] shadow-md">
                  <Gift className="w-5 h-5" /> Free for Littles
                </span>
                <p className="font-headline text-3xl sm:text-4xl md:text-5xl font-bold text-white leading-tight drop-shadow-sm">
                  Also,{' '}
                  <span className="text-amber-200 italic underline decoration-amber-300 decoration-2 underline-offset-4">
                    Free Books for our littles
                  </span>{' '}
                  available — Check out!
                </p>
              </div>

              <div className="relative z-10 flex flex-wrap items-center justify-center gap-4 shrink-0">
                <Button
                  type="button"
                  onClick={() => {
                    setFilter('free');
                    setSelectedGenre('All');
                    document.getElementById('book-collection')?.scrollIntoView({
                      behavior: 'smooth',
                      block: 'start',
                    });
                  }}
                  className="bg-amber-300 text-[#2C1810] hover:bg-amber-200 rounded-full px-8 h-auto py-4 text-sm md:text-base font-extrabold uppercase tracking-wider shadow-xl transition-transform hover:scale-[1.02]"
                >
                  <Gift className="mr-2 w-5 h-5" /> Check Out Free Books ({FREE_BOOKS.length})
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="rounded-full px-7 h-auto py-4 bg-white/10 border-2 border-amber-200/80 text-white hover:bg-amber-200 hover:text-[#2C1810] text-sm md:text-base font-bold uppercase tracking-wider backdrop-blur-sm transition-colors"
                >
                  <Link href="/premium-books">
                    Premium Books Page <ArrowRight className="ml-2 w-4 h-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Collection Grid */}
        <section id="book-collection" className="pb-32 pt-24 scroll-mt-24">
          <div className="container mx-auto px-6 md:px-12">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8 gap-6">
              <div className="space-y-2">
                <h2 className="font-headline text-4xl text-foreground">Illustrated Stories &amp; Flipbooks</h2>
                <p className="text-muted-foreground italic font-headline text-lg">
                  Explore free illustrated editions, save favorites to My Library, or turn pages in our flipbook reader.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="button"
                  variant={filter === 'all' ? 'default' : 'outline'}
                  onClick={() => setFilter('all')}
                  className={`rounded-full px-6 h-10 text-xs font-bold uppercase tracking-widest ${
                    filter === 'all'
                      ? 'bg-rose-pink text-white'
                      : 'border-rose-pink/30 text-rose-pink hover:bg-rose-pink/5'
                  }`}
                >
                  All Books ({BOOKS.length})
                </Button>
                <Button
                  type="button"
                  variant={filter === 'free' ? 'default' : 'outline'}
                  onClick={() => setFilter('free')}
                  className={`rounded-full px-6 h-10 text-xs font-bold uppercase tracking-widest ${
                    filter === 'free'
                      ? 'bg-emerald-600 text-white hover:bg-emerald-600/90'
                      : 'border-emerald-600/30 text-emerald-700 hover:bg-emerald-50'
                  }`}
                >
                  <Gift className="w-3.5 h-3.5 mr-2" /> Free Collection ({FREE_BOOKS.length})
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="rounded-full px-6 h-10 border-rose-pink text-rose-pink hover:bg-rose-pink hover:text-white text-xs font-bold uppercase tracking-widest"
                >
                  <Link href="/library">
                    <Library className="w-3.5 h-3.5 mr-2" /> My Library
                  </Link>
                </Button>
              </div>
            </div>

            {/* Inline Title & Genre Filter Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10 p-4 rounded-3xl bg-white/60 backdrop-blur-md border border-rose-pink/15 shadow-sm">
              <div className="relative w-full md:w-80">
                <Search className="w-4 h-4 text-rose-pink/70 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by book title or genre..."
                  aria-label="Filter books by title or genre"
                  className="w-full h-10 pl-10 pr-9 rounded-full bg-white border border-rose-pink/20 focus:border-rose-pink focus:outline-none focus:ring-2 focus:ring-rose-pink/20 text-sm text-foreground placeholder:text-muted-foreground/70"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear filter"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-rose-pink"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {genres.map((genre) => (
                  <button
                    key={genre}
                    type="button"
                    onClick={() => setSelectedGenre(genre)}
                    className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider transition-all ${
                      selectedGenre === genre
                        ? 'bg-rose-pink text-white shadow-sm'
                        : 'bg-rose-pink/10 text-rose-pink hover:bg-rose-pink/20'
                    }`}
                  >
                    {genre}
                  </button>
                ))}
              </div>
            </div>

            {displayedBooks.length === 0 ? (
              <div className="glass-morphism rounded-[2.5rem] p-12 text-center space-y-4 max-w-xl mx-auto">
                <p className="font-headline text-2xl text-foreground">
                  No matching stories found
                </p>
                <p className="font-headline italic text-muted-foreground">
                  Try clearing your search filter or picking another genre to explore all PETALS books.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedGenre('All');
                    setFilter('all');
                  }}
                  className="rounded-full border-rose-pink text-rose-pink hover:bg-rose-pink hover:text-white text-xs font-bold uppercase tracking-widest"
                >
                  Reset Filters
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {displayedBooks.map((book, index) => {
                const bookImg = getBookImage(book.id);
                return (
                  <motion.div
                    key={book.id}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: (index % 4) * 0.1 }}
                    className="group bg-white/40 backdrop-blur-sm rounded-[2rem] p-5 border border-white/20 shadow-lg hover:shadow-2xl transition-all duration-500 flex flex-col"
                  >
                    <Link
                      href={`/books/${book.id}`}
                      className="relative aspect-[3/4] rounded-xl overflow-hidden shadow-md mb-6 group-hover:scale-[1.02] transition-transform duration-500 block"
                    >
                      {bookImg.imageUrl && (
                        <Image
                          src={bookImg.imageUrl}
                          alt={book.title}
                          fill
                          className="object-cover"
                          data-ai-hint={bookImg.imageHint}
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent" />
                      <span
                        className={`absolute top-3 left-3 px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest shadow-sm backdrop-blur-md ${
                          book.isFree
                            ? 'bg-emerald-500/90 text-white'
                            : 'bg-white/90 text-rose-pink'
                        }`}
                      >
                        {book.isFree ? 'Free Edition' : 'Free Sample'}
                      </span>
                    </Link>

                    <div className="space-y-4 flex-1 flex flex-col">
                      <div className="flex items-center gap-4 justify-between text-[10px] font-bold uppercase tracking-widest text-rose-pink">
                        <span>{book.genre}</span>
                        <div className="flex items-center gap-1 text-fairy-gold">
                          <Star className="w-3 h-3 fill-current" />
                          <span className="text-muted-foreground">{book.rating}</span>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <Link href={`/books/${book.id}`} className="block">
                          <h3 className="font-headline text-xl leading-tight group-hover:text-rose-pink transition-colors text-foreground">
                            {book.title}
                          </h3>
                        </Link>
                        <p className="text-xs font-headline italic text-rose-pink/80">
                          {book.subtitle}
                        </p>
                      </div>

                      <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed flex-1">
                        {book.description}
                      </p>

                      <div className="flex items-center gap-2 pt-4">
                        <SaveToLibraryButton
                          bookId={book.id}
                          bookTitle={book.title}
                          mode="add"
                          variant="default"
                          className="flex-1 rounded-xl shadow-md h-10 px-3 text-[11px] font-bold uppercase tracking-wider"
                        />
                        <BookShareButton
                          book={book}
                          imageUrl={bookImg.imageUrl}
                          variant="icon"
                          className="h-10 w-10 shrink-0"
                        />
                        <Button 
                          asChild
                          variant="outline"
                          size="icon"
                          aria-label={`Buy ${book.title}`}
                          className="h-10 w-10 shrink-0 border-fairy-gold/50 text-fairy-gold hover:bg-fairy-gold/10 rounded-xl"
                        >
                          <a href={book.amazonUrl} target="_blank" rel="noopener noreferrer">
                            <ShoppingBag className="w-4 h-4" />
                          </a>
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default function BooksPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-pearl-white flex items-center justify-center font-headline italic text-xl text-rose-pink">
          Opening the PETALS Book Library...
        </div>
      }
    >
      <BooksContent />
    </Suspense>
  );
}
