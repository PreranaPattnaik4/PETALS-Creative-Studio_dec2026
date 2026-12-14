"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Crown,
  Gift,
  Library,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { Navbar } from "@/components/Petals/Navbar";
import { Footer } from "@/components/Petals/Footer";
import { FloatingPetals } from "@/components/Petals/FloatingPetals";
import { BookShareButton } from "@/components/Petals/BookShareButton";
import { SaveToLibraryButton } from "@/components/Petals/SaveToLibraryButton";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger, DialogTitle } from "@/components/ui/dialog";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import {
  PREMIUM_BOOKS,
  FREE_BOOKS,
  BOOKS,
  getBookImage,
  getBookTypeLabel,
  hasVerifiedAmazonUrl,
} from "@/lib/books-data";

const featuredTaleSisters = {
  id: "featured-sisters",
  category: "Featured Tale",
  url: PlaceHolderImages.find((img) => img.id === "gallery-sisters")?.imageUrl || "",
  title: "The Bond of Two Hearts: RoseBella & Lunaria",
  description: `RoseBella and Lunaria were sisters who shared more than just blood; they shared a destiny that would change their kingdom forever. Together, they navigated a world that feared what it could not understand.`,
};

export default function PremiumBooksPage() {
  const [selectedGenre, setSelectedGenre] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");

  const canvaCompositeHeroUrl = PlaceHolderImages.find((img) => img.id === "canva_composite_hero_collage")?.imageUrl || "";

  const genres = useMemo(
    () => ["All", ...Array.from(new Set(PREMIUM_BOOKS.map((book) => book.genre)))],
    []
  );

  const displayedBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PREMIUM_BOOKS.filter((book) => {
      const matchesGenre = selectedGenre === "All" || book.genre === selectedGenre;
      if (!matchesGenre) return false;
      if (!q) return true;
      return (
        book.title.toLowerCase().includes(q) ||
        book.subtitle.toLowerCase().includes(q) ||
        book.genre.toLowerCase().includes(q) ||
        book.themes.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, selectedGenre]);

  return (
    <div className="min-h-screen bg-pearl-white">
      <FloatingPetals />
      <Navbar />

      <main className="relative pt-32 pb-28">
        <div className="container mx-auto px-6 md:px-12 max-w-7xl space-y-16">
          {/* Breadcrumb */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Button
              asChild
              variant="ghost"
              className="rounded-full text-rose-pink hover:bg-rose-pink/10 hover:text-rose-pink px-5 text-xs font-bold uppercase tracking-widest"
            >
              <Link href="/books">
                <ArrowLeft className="mr-2 w-4 h-4" /> Back to All Books
              </Link>
            </Button>

            <Button
              asChild
              variant="outline"
              className="rounded-full border-rose-pink/30 text-rose-pink hover:bg-rose-pink hover:text-white px-6 h-10 text-xs font-bold uppercase tracking-widest"
            >
              <Link href="/library">
                <Library className="mr-2 w-4 h-4" /> My Library
              </Link>
            </Button>
          </div>

          {/* Premium Split-Screen Hero inspired by UIFry (90vh - 100vh) */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="min-h-[88vh] lg:min-h-[92vh] rounded-[3.5rem] bg-gradient-to-br from-[#FAF6F0] via-[#F3EFEA] to-[#EAE3DC] border border-amber-300/40 shadow-2xl p-8 md:p-16 lg:p-20 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center relative overflow-hidden"
          >
            <div className="absolute -top-32 -left-32 w-96 h-96 bg-amber-300/20 blur-[130px] rounded-full pointer-events-none" />
            <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-rose-pink/15 blur-[130px] rounded-full pointer-events-none" />

            {/* Left Side: Branding, Title, Description & CTA */}
            <div className="lg:col-span-5 space-y-7 relative z-10 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-amber-200/90 text-amber-900 text-xs font-extrabold uppercase tracking-[0.3em] border border-amber-300/80 shadow-sm mx-auto lg:mx-0">
                <Crown className="w-4 h-4" /> PETALS PREMIUM BOOKS
              </div>

              <h1 className="font-headline text-4xl sm:text-6xl md:text-7xl text-foreground leading-[1.15]">
                Discover Stories <span className="italic text-rose-pink block sm:inline">Beyond Imagination.</span>
              </h1>

              <p className="text-lg md:text-xl text-muted-foreground font-headline italic leading-relaxed max-w-xl mx-auto lg:mx-0">
                Explore our keepsake illustrated storybooks, inspirational family classics, and sweeping middle-grade adventures crafted to treasure forever in every home.
              </p>

              <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-4">
                <Button
                  asChild
                  className="bg-rose-pink text-white hover:bg-rose-pink/90 rounded-full px-9 h-14 text-xs font-extrabold uppercase tracking-widest shadow-xl shadow-rose-pink/25"
                >
                  <Link href="#book-catalog">
                    <BookOpen className="mr-2.5 w-4 h-4" /> Explore Books <ArrowRight className="ml-2 w-4 h-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="rounded-full px-8 h-14 border-amber-300/80 text-amber-900 hover:bg-amber-100 text-xs font-extrabold uppercase tracking-widest bg-white/60 backdrop-blur-sm"
                >
                  <Link href="/library">My Library</Link>
                </Button>
              </div>
            </div>

            {/* Right Side: Canva Composition Composite Image */}
            <div className="lg:col-span-7 relative flex items-center justify-center w-full h-[450px] sm:h-[550px] lg:h-[640px]">
              <div className="relative w-full h-full max-w-[720px] rounded-[2.5rem] overflow-hidden shadow-[0_30px_90px_-20px_rgba(166,123,91,0.35)] border-4 border-white/90 bg-[#F4EFEB]">
                {canvaCompositeHeroUrl ? (
                  <Image
                    src={canvaCompositeHeroUrl}
                    alt="PETALS An Illustrated Collection - Premium Books Collage"
                    fill
                    priority
                    className="object-contain p-2 sm:p-4"
                    data-ai-hint="composite book covers collage"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground font-headline italic">
                    Loading Composition...
                  </div>
                )}
              </div>
            </div>
          </motion.section>

          {/* Search & Genre Filters */}
          <div id="book-catalog" className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-3xl bg-white/70 backdrop-blur-md border border-rose-pink/15 shadow-sm scroll-mt-28">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-rose-pink/70 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search premium books..."
                aria-label="Search premium books"
                className="w-full h-10 pl-10 pr-9 rounded-full bg-white border border-rose-pink/20 focus:border-rose-pink focus:outline-none focus:ring-2 focus:ring-rose-pink/20 text-sm text-foreground"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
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
                      ? "bg-rose-pink text-white shadow-sm"
                      : "bg-rose-pink/10 text-rose-pink hover:bg-rose-pink/20"
                  }`}
                >
                  {genre}
                </button>
              ))}
            </div>
          </div>

          {/* Premium Books Grid */}
          {displayedBooks.length === 0 ? (
            <div className="glass-morphism rounded-[2.5rem] p-12 text-center space-y-4 max-w-xl mx-auto">
              <p className="font-headline text-2xl text-foreground">
                No matching premium books found
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedGenre("All");
                }}
                className="rounded-full border-rose-pink text-rose-pink hover:bg-rose-pink hover:text-white text-xs font-bold uppercase tracking-widest"
              >
                Reset Filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {displayedBooks.map((book, index) => {
                const bookImg = getBookImage(book.coverImageId || book.id, book.coverUrl);
                const amazonAvailable = hasVerifiedAmazonUrl(book.amazonUrl);

                return (
                  <motion.div
                    key={book.id}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: (index % 4) * 0.08 }}
                    className="group bg-white/75 backdrop-blur-md rounded-[2.25rem] p-5 border border-amber-200/70 shadow-lg hover:shadow-2xl transition-all duration-500 flex flex-col"
                  >
                    <Link
                      href={`/books/${book.id}`}
                      className="relative aspect-[3/4] rounded-2xl overflow-hidden shadow-md mb-5 group-hover:scale-[1.02] transition-transform duration-500 block"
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
                      <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                      <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-amber-500/95 text-white text-[9px] font-bold uppercase tracking-widest shadow-sm flex items-center gap-1">
                        <Crown className="w-2.5 h-2.5" /> Premium
                      </span>
                      <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md text-white text-[9px] font-bold uppercase tracking-wider">
                        {getBookTypeLabel(book.bookType)}
                      </span>
                    </Link>

                    <div className="space-y-3 flex-1 flex flex-col">
                      <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-rose-pink">
                        <span>{book.genre}</span>
                        <div className="flex items-center gap-1 text-fairy-gold">
                          <Star className="w-3 h-3 fill-current" />
                          <span className="text-muted-foreground">{book.rating}</span>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <Link href={`/books/${book.id}`} className="block">
                          <h2 className="font-headline text-xl leading-tight group-hover:text-rose-pink transition-colors text-foreground">
                            {book.title}
                          </h2>
                        </Link>
                        <p className="text-xs font-headline italic text-rose-pink/80">
                          {book.subtitle} • {book.ageGroup}
                        </p>
                      </div>

                      <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed flex-1">
                        {book.description}
                      </p>

                      <div className="space-y-2 pt-3 border-t border-rose-pink/10">
                        <div className="flex items-center gap-2">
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
                          {amazonAvailable && (
                            <Button
                              asChild
                              variant="outline"
                              size="icon"
                              aria-label={`Order ${book.title} on Amazon`}
                              className="h-10 w-10 shrink-0 border-amber-400 text-amber-800 hover:bg-amber-50 rounded-xl"
                            >
                              <a
                                href={book.amazonUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <ShoppingBag className="w-4 h-4" />
                              </a>
                            </Button>
                          )}
                        </div>

                        <Button
                          asChild
                          variant="ghost"
                          className="w-full h-9 rounded-xl text-rose-pink hover:bg-rose-pink/10 text-[11px] font-bold uppercase tracking-widest"
                        >
                          <Link href={`/books/${book.id}`}>
                            <Sparkles className="mr-1.5 w-3.5 h-3.5" /> Read Synopsis &amp; Details
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* Featured Tale: RoseBella & Lunaria */}
          <section className="pt-8 relative">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="group relative"
            >
              <div className="absolute inset-0 bg-rose-pink/10 blur-[100px] rounded-full scale-110 opacity-30 group-hover:opacity-50 transition-opacity pointer-events-none" />
              <div className="relative glass-morphism rounded-[3rem] md:rounded-[4rem] overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-0 border border-white/40 shadow-2xl">
                <div className="lg:col-span-7 relative h-[400px] lg:h-[600px] overflow-hidden">
                  {featuredTaleSisters.url && (
                    <Image
                      src={featuredTaleSisters.url}
                      alt={featuredTaleSisters.title}
                      fill
                      className="object-cover transition-transform duration-1000 group-hover:scale-105"
                    />
                  )}
                </div>
                <div className="lg:col-span-5 p-8 md:p-16 flex flex-col justify-center space-y-8 bg-white/40 backdrop-blur-md">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-rose-pink font-bold uppercase tracking-[0.2em] text-xs">
                      <BookOpen className="w-4 h-4" /> Featured Tale
                    </div>
                    <h2 className="font-headline text-4xl md:text-5xl leading-tight text-foreground">
                      {featuredTaleSisters.title}
                    </h2>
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
          </section>

          {/* Free for Littles Banner (just above Footer, with Image Card) */}
          {(() => {
            const spotlightFreeBook = FREE_BOOKS[0];
            const spotlightImg = spotlightFreeBook
              ? getBookImage(
                  spotlightFreeBook.coverImageId || spotlightFreeBook.id,
                  spotlightFreeBook.coverUrl
                )
              : null;

            return (
              <section className="pt-4">
                <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-r from-[#3B2314] via-[#4A2C1A] to-[#2C1810] p-7 md:p-10 border-2 border-amber-300/70 shadow-2xl shadow-[#2C1810]/30 flex flex-col md:flex-row items-center gap-8">
                  <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-amber-400/15 blur-3xl pointer-events-none" />

                  {spotlightFreeBook && spotlightImg?.imageUrl && (
                    <Link
                      href="/books#book-collection"
                      className="group relative z-10 w-44 sm:w-52 aspect-[3/4] rounded-2xl overflow-hidden border-2 border-amber-200/80 shadow-xl shrink-0 block"
                    >
                      <Image
                        src={spotlightImg.imageUrl}
                        alt={spotlightFreeBook.title}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        data-ai-hint={spotlightImg.imageHint}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                      <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-amber-300 text-[#2C1810] text-[10px] font-extrabold uppercase tracking-widest shadow">
                        Free Edition
                      </span>
                      <span className="absolute bottom-3 left-3 right-3 text-white font-headline text-sm font-bold leading-snug drop-shadow">
                        {spotlightFreeBook.title}
                      </span>
                    </Link>
                  )}

                  <div className="relative z-10 flex-1 flex flex-col items-center md:items-start text-center md:text-left gap-4">
                    <span className="px-5 py-2 rounded-full bg-amber-300 text-[#2C1810] text-sm md:text-base font-extrabold uppercase tracking-[0.2em] inline-flex items-center gap-2 shadow-sm">
                      <Gift className="w-4 h-4" /> Free for Littles
                    </span>

                    <p className="font-headline text-3xl sm:text-4xl md:text-5xl font-bold text-white leading-tight">
                      Also,{' '}
                      <span className="text-amber-200 italic underline decoration-amber-300 decoration-2 underline-offset-4">
                        Free Books for our littles
                      </span>{' '}
                      available — Check out!
                    </p>

                    <p className="text-base md:text-lg font-headline italic text-amber-100/90 max-w-2xl">
                      Enjoy {FREE_BOOKS.length} complimentary illustrated storybooks and interactive flipbooks ready for young readers right away.
                    </p>

                    <div className="pt-1">
                      <Button
                        asChild
                        className="bg-amber-300 text-[#2C1810] hover:bg-amber-200 rounded-full px-8 h-auto py-4 text-sm md:text-base font-extrabold uppercase tracking-wider shadow-xl transition-transform hover:scale-[1.02]"
                      >
                        <Link href="/books#book-collection">
                          <Gift className="mr-2 w-5 h-5" /> Check Out Free Books ({FREE_BOOKS.length}) <ArrowRight className="ml-2 w-4 h-4" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </div>
              </section>
            );
          })()}
        </div>
      </main>

      <Footer />
    </div>
  );
}
