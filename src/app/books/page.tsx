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
import { FlipbookReader } from "@/components/Petals/FlipbookReader";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { BOOKS, FREE_BOOKS, getBookImage, type BookItem } from "@/lib/books-data";
import { motion } from "framer-motion";
import { Dialog, DialogContent, DialogTrigger, DialogTitle } from "@/components/ui/dialog";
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
  X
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

const featuredTaleSisters = {
  id: "featured-sisters", 
  category: "Featured Tale", 
  url: PlaceHolderImages.find(img => img.id === 'gallery-sisters')?.imageUrl || "", 
  title: "The Bond of Two Hearts: RoseBella & Lunaria",
  description: `RoseBella and Lunaria were sisters who shared more than just blood; they shared a destiny that would change their kingdom forever. Together, they navigated a world that feared what it could not understand.`
};

function BooksContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [filter, setFilter] = useState<'all' | 'free'>('all');
  const [selectedGenre, setSelectedGenre] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [activeFlipbook, setActiveFlipbook] = useState<BookItem | null>(null);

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

        {/* Big Featured Card: RoseBella & Lunaria */}
        <section className="py-24 relative overflow-hidden bg-white/30">
          <div className="container mx-auto px-12">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="group relative"
            >
              <div className="absolute inset-0 bg-rose-pink/10 blur-[100px] rounded-full scale-110 opacity-30 group-hover:opacity-50 transition-opacity" />
              <div className="relative glass-morphism rounded-[4rem] overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-0 border border-white/40 shadow-2xl">
                <div className="lg:col-span-7 relative h-[400px] lg:h-[600px] overflow-hidden">
                  <Image
                    src={featuredTaleSisters.url}
                    alt={featuredTaleSisters.title}
                    fill
                    className="object-cover transition-transform duration-1000 group-hover:scale-105"
                  />
                </div>
                <div className="lg:col-span-5 p-8 md:p-16 flex flex-col justify-center space-y-8 bg-white/40 backdrop-blur-md">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-rose-pink font-bold uppercase tracking-[0.2em] text-xs">
                      <BookOpen className="w-4 h-4" /> Featured Tale
                    </div>
                    <h3 className="font-headline text-4xl md:text-5xl leading-tight text-foreground">
                      {featuredTaleSisters.title}
                    </h3>
                    <p className="text-xl text-muted-foreground italic font-headline leading-relaxed">
                      {featuredTaleSisters.description}
                    </p>
                  </div>
                  
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button className="w-fit bg-rose-pink text-white h-12 rounded-2xl px-8 font-bold uppercase tracking-widest text-xs shadow-lg shadow-rose-pink/20 group/btn">
                        Read Full Lore <ArrowRight className="ml-2 w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-4xl p-0 overflow-hidden bg-white/95 backdrop-blur-xl border-none shadow-2xl rounded-[3rem]">
                      <DialogTitle className="sr-only">{featuredTaleSisters.title}</DialogTitle>
                      <div className="p-12 md:p-16 overflow-y-auto max-h-[80vh] custom-scrollbar">
                        <h3 className="font-headline text-5xl mb-8 text-foreground">{featuredTaleSisters.title}</h3>
                        <div className="whitespace-pre-wrap text-muted-foreground leading-relaxed italic font-headline text-xl">
                          {`🌹 RoseBella\nkind-hearted, gentle, loving, and deeply adored by everyone.\nBut RoseBella’s younger sister,\n🌙 Lunaria\nwas different.\nLunaria was curious, emotional, independent, and deeply connected to strange things others feared:\ndark forests\nwounded creatures\nforgotten magic\nlonely places\n\nAs a child, Lunaria rescued a tiny black kitten named:\n🖤 Nyx\nThough harmless and affectionate, villagers feared the kitten because of old superstitions.\nLunaria could never understand:\n“Why do people fear things that never hurt anyone?”\nThis slowly became the beginning of her loneliness.\n\nRoseBella always comforted and protected her younger sister.\nThe sisters loved each other deeply.\nThey played beneath silver trees with:\na small deer\ntwo little birds\nmoonflowers\nsongs\nmagical stories\n\nBut while RoseBella was naturally loved by everyone,\nLunaria slowly began feeling emotionally different and misunderstood.\n\nOne day Lunaria discovered an ancient magical book:\n📖 Moonlight Veils\nAt first, the book showed only gentle magic:\nhealing light\nmoonfire\nemotional magic\npeaceful spells\n\nLunaria secretly practiced harmless magic beneath moonlight while Nyx slept beside her.\nBut society feared magic.\nAfter a misunderstanding involving Lunaria healing a wounded deer with magic, villagers began whispering that she was dangerous.\nTheir fear slowly isolated her emotionally.`}
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            </motion.div>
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
                        <Button 
                          type="button"
                          variant="default"
                          size="sm"
                          onClick={() => setActiveFlipbook(book)}
                          className="flex-1 bg-rose-pink text-white hover:bg-rose-pink/90 rounded-xl shadow-md h-10 text-xs font-bold uppercase tracking-widest"
                        >
                          <BookOpen className="mr-1.5 w-3.5 h-3.5" /> Flipbook
                        </Button>
                        <SaveToLibraryButton
                          bookId={book.id}
                          bookTitle={book.title}
                          variant="icon"
                          className="h-10 w-10 shrink-0"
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

      {activeFlipbook && (
        <FlipbookReader
          book={activeFlipbook}
          coverUrl={getBookImage(activeFlipbook.id).imageUrl}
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
