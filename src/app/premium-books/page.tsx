"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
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
  BookMarked,
  ChevronDown,
  Menu,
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

interface CategoryGroup {
  title: string;
  subcategories: string[];
}

const CATEGORY_GROUPS: CategoryGroup[] = [
  {
    title: "CHILDREN'S BOOKS",
    subcategories: [
      "Picture Books",
      "Bedtime Stories",
      "Fairy Tales",
      "Early Learning Books",
      "Adventure Stories",
      "Moral Stories",
      "Animal Stories",
    ],
  },
  {
    title: "FICTION & FANTASY",
    subcategories: [
      "Children's Fantasy",
      "Magical Adventures",
      "Middle-Grade Fiction",
      "Steampunk Fantasy",
      "Fantasy Worlds",
    ],
  },
  {
    title: "EDUCATIONAL",
    subcategories: [
      "Alphabet & Numbers",
      "Activity Books",
      "Learning Workbooks",
      "Science & Nature",
      "General Knowledge",
    ],
  },
  {
    title: "INSPIRATIONAL",
    subcategories: [
      "Motivational Stories",
      "Life Lessons",
      "Inspirational Books",
      "Personal Growth",
    ],
  },
  {
    title: "ILLUSTRATED COLLECTIONS",
    subcategories: [
      "Illustrated Storybooks",
      "Character-Based Stories",
      "Folklore & Mythology",
      "Collector Editions",
    ],
  },
];

export default function PremiumBooksPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL BOOKS");
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    "CHILDREN'S BOOKS": true,
    "FICTION & FANTASY": true,
    "EDUCATIONAL": true,
    "INSPIRATIONAL": true,
    "ILLUSTRATED COLLECTIONS": true,
  });

  const fullScreenBgUrl = "https://www.dropbox.com/scl/fi/gqxxmb0au9i8kk4oit9cf/8554faf8-f69b-4efb-a687-6d0c6f695dd6.png?rlkey=cnz2447nbm51jm85xsszsi4xl&st=7uk6gbp1&dl=0";

  const toggleGroup = (groupTitle: string) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [groupTitle]: !prev[groupTitle],
    }));
  };

  const getCountForCategory = (cat: string) => {
    if (cat === "ALL BOOKS") return PREMIUM_BOOKS.length;
    const q = cat.toLowerCase();
    return PREMIUM_BOOKS.filter((b) => {
      const matchGenre = b.genre.toLowerCase() === q;
      const matchTheme = b.themes.some((t) => t.toLowerCase().includes(q));
      const matchSub = b.subtitle.toLowerCase().includes(q);
      const matchDesc = b.description.toLowerCase().includes(q);
      return matchGenre || matchTheme || matchSub || matchDesc;
    }).length;
  };

  const displayedBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PREMIUM_BOOKS.filter((book) => {
      if (selectedCategory !== "ALL BOOKS") {
        const catQ = selectedCategory.toLowerCase();
        const matchesGenre = book.genre.toLowerCase() === catQ;
        const matchesTheme = book.themes.some((t) => t.toLowerCase().includes(catQ));
        const matchesSub = book.subtitle.toLowerCase().includes(catQ);
        const matchesDesc = book.description.toLowerCase().includes(catQ);
        const matchesTitle = book.title.toLowerCase().includes(catQ);
        if (!matchesGenre && !matchesTheme && !matchesSub && !matchesDesc && !matchesTitle) {
          return false;
        }
      }

      if (!q) return true;
      return (
        book.title.toLowerCase().includes(q) ||
        book.subtitle.toLowerCase().includes(q) ||
        book.genre.toLowerCase().includes(q) ||
        book.themes.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [selectedCategory, searchQuery]);

  return (
    <div className="min-h-screen bg-pearl-white">
      <FloatingPetals />
      <Navbar />

      {/* LOCKED HERO SECTION: EXACTLY 100vh FULL-SCREEN BACKGROUND HERO */}
      <section className="relative w-full h-screen min-h-[700px] flex items-center justify-center overflow-hidden bg-black">
        <div className="absolute inset-0 z-0">
          <Image
            src={fullScreenBgUrl}
            alt="PETALS Exclusive Collection Background"
            fill
            priority
            className="object-cover object-center scale-105 animate-fade-in"
            data-ai-hint="composite book covers background"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/30 backdrop-blur-[1px]" />
        </div>

        <div className="relative z-10 container mx-auto px-6 md:px-12 max-w-5xl text-center space-y-8 pt-20">
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-6"
          >
            <span className="inline-block px-5 py-2 rounded-full bg-amber-300/20 border border-amber-300/40 text-amber-200 text-xs md:text-sm font-extrabold uppercase tracking-[0.35em] shadow-lg backdrop-blur-md">
              PETALS EXCLUSIVE COLLECTION
            </span>

            <h1 className="font-headline text-5xl sm:text-7xl md:text-8xl text-white font-bold leading-[1.1] tracking-tight drop-shadow-md">
              Discover Stories <span className="italic text-amber-300 block sm:inline">Beyond Imagination.</span>
            </h1>

            <p className="font-headline italic text-lg sm:text-xl md:text-2xl text-amber-100/90 max-w-3xl mx-auto leading-relaxed drop-shadow">
              Explore beautifully illustrated premium storybooks, magical adventures and timeless tales crafted to inspire readers of every generation.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="pt-4 flex flex-wrap items-center justify-center gap-4"
          >
            <Button
              asChild
              className="bg-amber-300 text-amber-950 hover:bg-amber-200 rounded-full px-10 h-14 text-xs md:text-sm font-extrabold uppercase tracking-widest shadow-2xl transition-transform hover:scale-105"
            >
              <Link href="#book-catalog">
                <BookOpen className="mr-2.5 w-4 h-4" /> EXPLORE PREMIUM BOOKS <ArrowRight className="ml-2 w-4 h-4" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="rounded-full px-9 h-14 border-white/40 text-white hover:bg-white hover:text-amber-950 text-xs md:text-sm font-extrabold uppercase tracking-widest bg-white/10 backdrop-blur-md transition-colors"
            >
              <Link href="/library">My Library</Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Main Content Sections Below Hero with Interactive Left Sidebar */}
      <main id="book-catalog" className="relative pt-16 pb-28 scroll-mt-24">
        <div className="container mx-auto px-4 sm:px-6 md:px-12 max-w-[1440px] space-y-16">
          {/* Breadcrumb & Mobile Drawer Trigger */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Button
              asChild
              variant="ghost"
              className="rounded-full text-rose-pink hover:bg-rose-pink/10 hover:text-rose-pink px-5 h-11 text-sm font-bold uppercase tracking-wider"
            >
              <Link href="/books">
                <ArrowLeft className="mr-2 w-4 h-4" /> Back to All Books
              </Link>
            </Button>

            <div className="flex items-center gap-3">
              <Button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                className="lg:hidden rounded-full bg-[#4A2C1A] text-amber-100 hover:bg-[#3B2314] px-6 h-11 text-sm font-bold uppercase tracking-wider shadow-md"
              >
                <Menu className="w-4 h-4 mr-2" /> Categories
              </Button>

              <Button
                asChild
                variant="outline"
                className="rounded-full border-rose-pink/30 text-rose-pink hover:bg-rose-pink hover:text-white px-6 h-11 text-sm font-bold uppercase tracking-wider"
              >
                <Link href="/library">
                  <Library className="mr-2 w-4 h-4" /> My Library
                </Link>
              </Button>
            </div>
          </div>

          {/* Optimized Layout: 260px Sticky Left Sidebar + Expandable Right Content */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Desktop Left Sidebar (260px) */}
            <aside className="hidden lg:block lg:col-span-3 sticky top-28 bg-[#FAF6F0] border border-[#E4DCD0] rounded-[2rem] p-5 shadow-xl space-y-6">
              <div className="flex items-center gap-2.5 pb-4 border-b border-[#E4DCD0]">
                <BookMarked className="w-6 h-6 text-[#5A4A3A]" />
                <h3 className="font-headline text-lg xl:text-xl font-bold text-[#2C241D] tracking-wide">
                  EXPLORE BOOKS
                </h3>
              </div>

              <div className="space-y-3.5 text-sm font-bold">
                <button
                  type="button"
                  onClick={() => setSelectedCategory("ALL BOOKS")}
                  className={`w-full text-left px-4 py-3 rounded-xl uppercase tracking-wider transition-all flex items-center justify-between ${
                    selectedCategory === "ALL BOOKS"
                      ? "bg-[#4A2C1A] text-amber-100 shadow-md font-extrabold"
                      : "text-[#5A4A3A] hover:bg-[#EAE0D0]/70"
                  }`}
                >
                  <span className="text-sm font-bold">ALL BOOKS</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${selectedCategory === "ALL BOOKS" ? "bg-amber-300 text-[#2C1810]" : "bg-[#EAE0D0] text-[#5A4A3A]"}`}>
                    {PREMIUM_BOOKS.length}
                  </span>
                </button>

                {CATEGORY_GROUPS.map((group) => {
                  const isExpanded = expandedGroups[group.title] ?? true;
                  return (
                    <div key={group.title} className="space-y-2 pt-2">
                      <div className="flex items-center justify-between px-2 py-1 text-xs xl:text-sm font-extrabold uppercase tracking-wider text-[#7A6A5A]">
                        <button
                          type="button"
                          onClick={() => toggleGroup(group.title)}
                          className="flex items-center gap-2 hover:text-[#2C241D] text-left flex-1"
                        >
                          <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? '' : '-rotate-90'}`} />
                          <span className="truncate">{group.title}</span>
                        </button>
                      </div>

                      {isExpanded && (
                        <div className="space-y-1.5 pl-2.5 border-l-2 border-[#E4DCD0] ml-1.5">
                          {group.subcategories.map((sub) => {
                            const active = selectedCategory === sub;
                            const count = getCountForCategory(sub);
                            return (
                              <button
                                key={sub}
                                type="button"
                                onClick={() => setSelectedCategory(sub)}
                                className={`w-full text-left px-3 py-2 rounded-lg text-sm font-semibold tracking-wide transition-all flex items-center justify-between ${
                                  active
                                    ? "bg-[#4A2C1A] text-amber-100 font-bold shadow-sm"
                                    : "text-[#5A4A3A] hover:bg-[#EAE0D0]/60"
                                }`}
                              >
                                <span className="truncate">{sub}</span>
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${active ? "bg-amber-300 text-[#2C1810]" : "bg-[#EAE0D0] text-[#7A6A5A]"}`}>
                                  {count}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </aside>

            {/* Mobile Drawer */}
            <AnimatePresence>
              {mobileDrawerOpen && (
                <div className="fixed inset-0 z-50 lg:hidden">
                  <div
                    className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                    onClick={() => setMobileDrawerOpen(false)}
                  />
                  <motion.div
                    initial={{ x: "-100%" }}
                    animate={{ x: 0 }}
                    exit={{ x: "-100%" }}
                    transition={{ type: "spring", damping: 25, stiffness: 200 }}
                    className="absolute left-0 top-0 bottom-0 w-80 bg-[#FAF6F0] p-6 shadow-2xl overflow-y-auto space-y-6 z-10"
                  >
                    <div className="flex items-center justify-between pb-4 border-b border-[#E4DCD0]">
                      <div className="flex items-center gap-2">
                        <BookMarked className="w-6 h-6 text-[#5A4A3A]" />
                        <h3 className="font-headline text-xl font-bold text-[#2C241D]">
                          EXPLORE BOOKS
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setMobileDrawerOpen(false)}
                        className="p-2 rounded-full hover:bg-[#EAE0D0] text-[#5A4A3A]"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="space-y-4 text-sm font-bold">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCategory("ALL BOOKS");
                          setMobileDrawerOpen(false);
                        }}
                        className={`w-full text-left px-4 py-3.5 rounded-xl uppercase tracking-wider transition-all flex items-center justify-between ${
                          selectedCategory === "ALL BOOKS"
                            ? "bg-[#4A2C1A] text-amber-100 shadow-md font-extrabold"
                            : "text-[#5A4A3A] hover:bg-[#EAE0D0]/70"
                        }`}
                      >
                        <span className="text-sm font-bold">ALL BOOKS</span>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${selectedCategory === "ALL BOOKS" ? "bg-amber-300 text-[#2C1810]" : "bg-[#EAE0D0] text-[#5A4A3A]"}`}>
                          {PREMIUM_BOOKS.length}
                        </span>
                      </button>

                      {CATEGORY_GROUPS.map((group) => (
                        <div key={group.title} className="space-y-2 pt-2">
                          <div className="px-3 py-1.5 text-xs xl:text-sm font-extrabold uppercase tracking-wider text-[#7A6A5A]">
                            {group.title}
                          </div>
                          <div className="space-y-1.5 pl-3 border-l-2 border-[#E4DCD0] ml-2">
                            {group.subcategories.map((sub) => {
                              const active = selectedCategory === sub;
                              const count = getCountForCategory(sub);
                              return (
                                <button
                                  key={sub}
                                  type="button"
                                  onClick={() => {
                                    setSelectedCategory(sub);
                                    setMobileDrawerOpen(false);
                                  }}
                                  className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-semibold tracking-wide transition-all flex items-center justify-between ${
                                    active
                                      ? "bg-[#4A2C1A] text-amber-100 font-bold shadow-sm"
                                      : "text-[#5A4A3A] hover:bg-[#EAE0D0]/60"
                                  }`}
                                >
                                  <span className="truncate">{sub}</span>
                                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${active ? "bg-amber-300 text-[#2C1810]" : "bg-[#EAE0D0] text-[#7A6A5A]"}`}>
                                    {count}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

            {/* Right Side: Search & Premium Book Collection Grid (Expanded width) */}
            <div className="lg:col-span-9 space-y-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-3xl bg-white/70 backdrop-blur-md border border-rose-pink/15 shadow-sm">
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

                <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-amber-100/70 border border-amber-200 text-amber-900 text-xs font-bold uppercase tracking-wider">
                  <span>Category:</span>
                  <span className="text-rose-pink font-extrabold">{selectedCategory}</span>
                  {selectedCategory !== "ALL BOOKS" && (
                    <button
                      type="button"
                      onClick={() => setSelectedCategory("ALL BOOKS")}
                      className="ml-2 text-amber-900 hover:text-rose-pink"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Premium Books Grid */}
              {displayedBooks.length === 0 ? (
                <div className="glass-morphism rounded-[2.5rem] p-12 text-center space-y-4 max-w-xl mx-auto">
                  <p className="font-headline text-2xl text-foreground">
                    No matching books found in &ldquo;{selectedCategory}&rdquo;
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setSelectedCategory("ALL BOOKS");
                      setSearchQuery("");
                    }}
                    className="rounded-full border-rose-pink text-rose-pink hover:bg-rose-pink hover:text-white text-xs font-bold uppercase tracking-widest"
                  >
                    View All Books
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {displayedBooks.map((book, index) => {
                    const bookImg = getBookImage(book.coverImageId || book.id, book.coverUrl);
                    const amazonAvailable = hasVerifiedAmazonUrl(book.amazonUrl);

                    return (
                      <motion.div
                        key={book.id}
                        initial={{ opacity: 0, y: 24 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: (index % 3) * 0.08 }}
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
                              <h2 className="font-headline text-2xl font-bold leading-tight group-hover:text-rose-pink transition-colors text-foreground">
                                {book.title}
                              </h2>
                            </Link>
                            <p className="text-xs sm:text-sm font-headline italic text-rose-pink/80">
                              {book.subtitle} • {book.ageGroup}
                            </p>
                          </div>

                          <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed flex-1">
                            {book.description}
                          </p>

                          <div className="space-y-2.5 pt-3 border-t border-rose-pink/10">
                            <div className="flex items-center gap-2">
                              <SaveToLibraryButton
                                bookId={book.id}
                                bookTitle={book.title}
                                mode="add"
                                variant="default"
                                className="flex-1 rounded-xl shadow-md h-11 px-4 text-xs sm:text-sm font-bold uppercase tracking-wider"
                              />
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
                                  className="h-11 w-11 shrink-0 border-amber-400 text-amber-800 hover:bg-amber-50 rounded-xl"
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
                              className="w-full h-10 rounded-xl text-rose-pink hover:bg-rose-pink/10 text-xs sm:text-sm font-bold uppercase tracking-wider"
                            >
                              <Link href={`/books/${book.id}`}>
                                <Sparkles className="mr-1.5 w-4 h-4" /> Read Synopsis &amp; Details
                              </Link>
                            </Button>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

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
                    <div className="flex items-center gap-2 text-rose-pink font-bold uppercase tracking-[0.2em] text-xs sm:text-sm">
                      <BookOpen className="w-4 h-4" /> Featured Tale
                    </div>
                    <h2 className="font-headline text-4xl md:text-5xl lg:text-6xl leading-tight text-foreground font-bold">
                      {featuredTaleSisters.title}
                    </h2>
                    <p className="text-xl md:text-2xl text-muted-foreground italic font-headline leading-relaxed">
                      {featuredTaleSisters.description}
                    </p>
                  </div>

                  <Dialog>
                    <DialogTrigger asChild>
                      <Button className="w-fit bg-rose-pink text-white h-13 rounded-2xl px-9 font-bold uppercase tracking-wider text-sm md:text-base shadow-lg shadow-rose-pink/20 group/btn">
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
