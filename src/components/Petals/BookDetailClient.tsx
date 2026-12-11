"use client";

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ShoppingBag,
  Sparkles,
  Star,
  Users,
  Quote,
  Gift,
  Images,
} from 'lucide-react';
import { Navbar } from '@/components/Petals/Navbar';
import { Footer } from '@/components/Petals/Footer';
import { FloatingPetals } from '@/components/Petals/FloatingPetals';
import { BookShareButton } from '@/components/Petals/BookShareButton';
import { SaveToLibraryButton } from '@/components/Petals/SaveToLibraryButton';
import { FlipbookReader } from '@/components/Petals/FlipbookReader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BOOKS, getBookImage, type BookItem } from '@/lib/books-data';

interface BookDetailClientProps {
  book: BookItem;
  imageUrl: string;
  imageHint: string;
}

export function BookDetailClient({ book, imageUrl, imageHint }: BookDetailClientProps) {
  const relatedBooks = BOOKS.filter((item) => item.id !== book.id).slice(0, 4);
  const [flipbookOpen, setFlipbookOpen] = useState(false);
  const [selectedSpread, setSelectedSpread] = useState(0);

  const openFlipbookAt = (spread: number) => {
    setSelectedSpread(spread);
    setFlipbookOpen(true);
  };

  return (
    <div className="min-h-screen bg-pearl-white">
      <FloatingPetals />
      <Navbar />

      <main className="relative pt-32 pb-24">
        <div className="container mx-auto px-6 md:px-12 max-w-7xl">
          {/* Back Breadcrumb */}
          <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
            <Button
              asChild
              variant="ghost"
              className="rounded-full text-rose-pink hover:bg-rose-pink/10 hover:text-rose-pink px-5 text-xs font-bold uppercase tracking-widest"
            >
              <Link href="/books">
                <ArrowLeft className="mr-2 w-4 h-4" /> Back to Book Library
              </Link>
            </Button>

            <Button
              asChild
              variant="outline"
              className="rounded-full border-rose-pink/30 text-rose-pink hover:bg-rose-pink hover:text-white px-6 h-10 text-xs font-bold uppercase tracking-widest"
            >
              <Link href="/library">My Library &amp; Free Collection</Link>
            </Button>
          </div>

          {/* Main Book Showcase */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="glass-morphism rounded-[3rem] md:rounded-[4rem] p-8 md:p-16 border border-white/50 shadow-2xl grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative overflow-hidden"
          >
            {/* Ambient Glow */}
            <div className="absolute -top-24 -right-24 w-96 h-96 bg-rose-pink/15 blur-[120px] rounded-full pointer-events-none" />

            {/* Book Cover */}
            <div className="lg:col-span-5 flex flex-col items-center gap-5">
              <button
                type="button"
                onClick={() => openFlipbookAt(0)}
                className="group relative w-full max-w-[380px] aspect-[3/4] rounded-[2.5rem] overflow-hidden shadow-[0_40px_90px_-20px_rgba(166,123,91,0.4)] border-4 border-white/70 text-left"
              >
                {imageUrl && (
                  <Image
                    src={imageUrl}
                    alt={book.title}
                    fill
                    priority
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    data-ai-hint={imageHint}
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center p-6">
                  <span className="px-5 py-2.5 rounded-full bg-white text-rose-pink text-xs font-bold uppercase tracking-widest shadow-xl flex items-center gap-2">
                    <BookOpen className="w-4 h-4" /> Open Interactive Flipbook
                  </span>
                </div>
              </button>
            </div>

            {/* Book Info & Actions */}
            <div className="lg:col-span-7 space-y-8 relative z-10">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-[0.25em] border ${
                      book.isFree
                        ? 'bg-emerald-500/15 text-emerald-700 border-emerald-500/25'
                        : 'bg-rose-pink/10 text-rose-pink border-rose-pink/20'
                    }`}
                  >
                    <Gift className="w-3.5 h-3.5" />{' '}
                    {book.isFree ? 'Free Full Edition' : 'Free Illustrated Sample'}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-rose-pink/10 text-rose-pink text-[10px] font-bold uppercase tracking-[0.25em] border border-rose-pink/20">
                    <Sparkles className="w-3.5 h-3.5" /> {book.genre}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/70 text-foreground text-[11px] font-bold uppercase tracking-widest border border-rose-pink/15">
                    <Star className="w-3.5 h-3.5 text-fairy-gold fill-current" /> {book.rating}
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground px-2">
                    {book.ageGroup} • {book.pages}
                  </span>
                </div>

                <h1 className="font-headline text-4xl md:text-6xl text-foreground leading-tight">
                  {book.title}
                </h1>
                <p className="text-xl md:text-2xl font-headline italic text-rose-pink">
                  {book.subtitle}
                </p>
              </div>

              <p className="text-lg md:text-xl text-muted-foreground font-headline italic leading-relaxed">
                {book.fullSynopsis}
              </p>

              {/* Featured Quote / Excerpt */}
              <div className="p-6 md:p-8 rounded-[2rem] bg-rose-pink/5 border border-rose-pink/15 border-l-4 border-l-rose-pink space-y-2">
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.3em] text-rose-pink">
                  <Quote className="w-3.5 h-3.5" /> Story Excerpt
                </div>
                <p className="font-headline italic text-lg md:text-xl text-foreground leading-relaxed">
                  {book.excerpt}
                </p>
              </div>

              {/* Themes */}
              <div className="flex flex-wrap gap-2">
                {book.themes.map((theme) => (
                  <Badge
                    key={theme}
                    variant="secondary"
                    className="bg-white/70 text-foreground border border-rose-pink/15 px-4 py-1.5 text-xs font-medium"
                  >
                    {theme}
                  </Badge>
                ))}
              </div>

              {/* Primary CTAs: Flipbook + Save to Library + Share + Buy */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button
                  type="button"
                  onClick={() => openFlipbookAt(0)}
                  className="bg-rose-pink text-white hover:bg-rose-pink/90 rounded-full px-8 h-12 text-xs font-bold uppercase tracking-widest shadow-xl shadow-rose-pink/25"
                >
                  <BookOpen className="mr-2 w-4 h-4" /> Open Flipbook
                </Button>

                <SaveToLibraryButton
                  bookId={book.id}
                  bookTitle={book.title}
                  variant="outline"
                  className="bg-white/60 backdrop-blur-md"
                />

                <BookShareButton
                  book={book}
                  imageUrl={imageUrl}
                  variant="outline"
                  className="bg-white/60 backdrop-blur-md"
                />

                {!book.isFree && (
                  <Button
                    asChild
                    variant="outline"
                    className="border-fairy-gold/60 text-foreground hover:bg-fairy-gold/10 rounded-full px-7 h-12 text-xs font-bold uppercase tracking-widest"
                  >
                    <a href={book.amazonUrl} target="_blank" rel="noopener noreferrer">
                      <ShoppingBag className="mr-2 w-4 h-4 text-rose-pink" /> Buy Full Book
                    </a>
                  </Button>
                )}

                <Button
                  asChild
                  variant="ghost"
                  className="text-rose-pink hover:bg-rose-pink/10 rounded-full px-6 h-12 text-xs font-bold uppercase tracking-widest"
                >
                  <a href={book.whatsappUrl} target="_blank" rel="noopener noreferrer">
                    <Users className="mr-2 w-4 h-4" /> Community
                  </a>
                </Button>
              </div>
            </div>
          </motion.div>

          {/* Illustrated Story Spreads Preview */}
          <section className="pt-24 space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-rose-pink text-xs font-bold uppercase tracking-[0.25em]">
                  <Images className="w-4 h-4" /> Illustrated Chapters
                </div>
                <h2 className="font-headline text-3xl md:text-4xl text-foreground">
                  Story with Illustrations
                </h2>
                <p className="font-headline italic text-lg text-muted-foreground">
                  Click any illustrated spread below to read inside the interactive flipbook.
                </p>
              </div>
              <Button
                type="button"
                onClick={() => openFlipbookAt(1)}
                className="w-fit bg-rose-pink text-white hover:bg-rose-pink/90 rounded-full px-7 h-11 text-xs font-bold uppercase tracking-widest"
              >
                <BookOpen className="mr-2 w-4 h-4" /> Start Reading Spreads
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {book.storyPages.map((page) => {
                const ill = getBookImage(page.illustrationId);
                return (
                  <motion.button
                    key={page.pageNumber}
                    type="button"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    onClick={() => openFlipbookAt(page.pageNumber)}
                    className="group text-left glass-morphism rounded-[2.5rem] overflow-hidden border border-white/60 shadow-lg hover:shadow-2xl transition-all grid grid-cols-1 sm:grid-cols-12"
                  >
                    <div className="sm:col-span-5 relative min-h-[220px]">
                      {ill.imageUrl && (
                        <Image
                          src={ill.imageUrl}
                          alt={page.illustrationCaption}
                          fill
                          className="object-cover transition-transform duration-700 group-hover:scale-105"
                          data-ai-hint={ill.imageHint}
                        />
                      )}
                    </div>
                    <div className="sm:col-span-7 p-6 md:p-8 flex flex-col justify-between bg-white/50 space-y-4">
                      <div className="space-y-2">
                        <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-rose-pink">
                          Spread {page.pageNumber}
                        </span>
                        <h3 className="font-headline text-2xl text-foreground group-hover:text-rose-pink transition-colors">
                          {page.chapterTitle}
                        </h3>
                        <p className="font-headline italic text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                          {page.text}
                        </p>
                      </div>
                      <span className="inline-flex items-center text-xs font-bold uppercase tracking-widest text-rose-pink">
                        Open in Flipbook <ArrowRight className="ml-2 w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      </span>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </section>

          {/* More Magical Stories */}
          <section className="pt-28">
            <div className="flex items-center justify-between mb-12 gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-rose-pink text-xs font-bold uppercase tracking-[0.25em]">
                  <BookOpen className="w-4 h-4" /> Continue Reading
                </div>
                <h2 className="font-headline text-3xl md:text-4xl text-foreground">
                  More Stories from PETALS
                </h2>
              </div>
              <Button
                asChild
                variant="outline"
                className="border-rose-pink text-rose-pink hover:bg-rose-pink hover:text-white rounded-full px-6 h-10 text-xs font-bold uppercase tracking-widest"
              >
                <Link href="/books">
                  View All <ArrowRight className="ml-2 w-3.5 h-3.5" />
                </Link>
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {relatedBooks.map((item) => {
                const img = getBookImage(item.id);
                return (
                  <Link
                    key={item.id}
                    href={`/books/${item.id}`}
                    className="group bg-white/50 backdrop-blur-sm rounded-[2rem] p-5 border border-white/40 shadow-md hover:shadow-2xl transition-all duration-500 flex flex-col"
                  >
                    <div className="relative aspect-[3/4] rounded-xl overflow-hidden shadow-md mb-5">
                      {img.imageUrl && (
                        <Image
                          src={img.imageUrl}
                          alt={item.title}
                          fill
                          className="object-cover transition-transform duration-700 group-hover:scale-105"
                          data-ai-hint={img.imageHint}
                        />
                      )}
                      {item.isFree && (
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-emerald-500/90 text-white text-[9px] font-bold uppercase tracking-widest">
                          Free
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-rose-pink mb-1">
                      {item.genre}
                    </p>
                    <h3 className="font-headline text-xl text-foreground group-hover:text-rose-pink transition-colors leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs font-headline italic text-muted-foreground mt-1">
                      {item.subtitle}
                    </p>
                  </Link>
                );
              })}
            </div>
          </section>
        </div>
      </main>

      <FlipbookReader
        book={book}
        coverUrl={imageUrl}
        initialSpread={selectedSpread}
        open={flipbookOpen}
        onOpenChange={setFlipbookOpen}
      />

      <Footer />
    </div>
  );
}
