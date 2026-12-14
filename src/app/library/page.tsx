"use client";

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Sparkles,
  Library,
  Star,
  Gift,
  Clock,
  ArrowRight,
  Images,
  CheckCircle2,
} from 'lucide-react';
import { Navbar } from '@/components/Petals/Navbar';
import { Footer } from '@/components/Petals/Footer';
import { FloatingPetals } from '@/components/Petals/FloatingPetals';
import { FlipbookReader } from '@/components/Petals/FlipbookReader';
import { SaveToLibraryButton } from '@/components/Petals/SaveToLibraryButton';
import { BookShareButton } from '@/components/Petals/BookShareButton';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BOOKS, FREE_BOOKS, getBookImage, type BookItem } from '@/lib/books-data';
import { useLibrary } from '@/hooks/use-library';
import { useToast } from '@/hooks/use-toast';

export default function LibraryPage() {
  const { hydrated, savedIds, progress, saveAllFree } = useLibrary();
  const { toast } = useToast();

  const [readerState, setReaderState] = useState<{
    book: BookItem | null;
    spread: number;
  }>({ book: null, spread: 0 });

  const savedBooks = useMemo(() => {
    if (!hydrated) return [];
    return savedIds
      .map((id) => BOOKS.find((b) => b.id === id))
      .filter((b): b is BookItem => Boolean(b));
  }, [hydrated, savedIds]);

  const recentRead = useMemo(() => {
    if (!hydrated) return null;
    const entries = Object.entries(progress);
    if (entries.length === 0) return null;
    entries.sort(
      (a, b) =>
        new Date(b[1].lastReadAt).getTime() - new Date(a[1].lastReadAt).getTime()
    );
    const [bookId, prog] = entries[0];
    const book = BOOKS.find((b) => b.id === bookId);
    if (!book) return null;
    return { book, prog };
  }, [hydrated, progress]);

  const illustratedHighlights = useMemo(() => {
    return FREE_BOOKS.flatMap((book) =>
      book.storyPages.slice(0, 2).map((page) => ({
        book,
        page,
        illustration: getBookImage(page.illustrationId),
      }))
    );
  }, []);

  const handleSaveAllFree = () => {
    saveAllFree();
    toast({
      title: 'Free Collection Added',
      description: `All ${FREE_BOOKS.length} free illustrated flipbooks are now saved in My Library.`,
    });
  };

  const renderBookCard = (book: BookItem, index: number) => {
    const cover = getBookImage(book.id);
    const bookProgress = hydrated ? progress[book.id] : undefined;
    const pct = bookProgress
      ? Math.min(
          100,
          Math.round(((bookProgress.currentPage + 1) / bookProgress.totalPages) * 100)
        )
      : 0;

    return (
      <motion.div
        key={book.id}
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: (index % 4) * 0.08 }}
        className="group bg-white/60 backdrop-blur-md rounded-[2.25rem] p-5 border border-rose-pink/15 shadow-lg hover:shadow-2xl transition-all duration-500 flex flex-col"
      >
        <div className="relative aspect-[3/4] rounded-2xl overflow-hidden shadow-md mb-5">
          <Link href={`/books/${book.id}`} className="block w-full h-full">
            {cover.imageUrl && (
              <Image
                src={cover.imageUrl}
                alt={book.title}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                data-ai-hint={cover.imageHint}
              />
            )}
          </Link>
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            <span
              className={`px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest shadow-sm backdrop-blur-md ${
                book.isFree
                  ? 'bg-emerald-500/90 text-white'
                  : 'bg-white/90 text-rose-pink'
              }`}
            >
              {book.isFree ? 'Free Edition' : 'Free Sample'}
            </span>
          </div>
          <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-md text-white text-[10px] font-bold flex items-center gap-1">
            <Star className="w-3 h-3 text-fairy-gold fill-current" /> {book.rating}
          </div>
        </div>

        <div className="space-y-3 flex-1 flex flex-col">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-rose-pink">
            <span>{book.genre}</span>
            <span>{book.storyPages.length} Spreads</span>
          </div>

          <Link href={`/books/${book.id}`} className="block">
            <h3 className="font-headline text-xl text-foreground group-hover:text-rose-pink transition-colors leading-snug">
              {book.title}
            </h3>
          </Link>
          <p className="text-xs font-headline italic text-rose-pink/80">{book.subtitle}</p>
          <p className="text-sm text-muted-foreground line-clamp-2 flex-1">
            {book.description}
          </p>

          {bookProgress && (
            <div className="space-y-1.5 pt-1">
              <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                <span>Reading Progress</span>
                <span>{pct}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-rose-pink/15 overflow-hidden">
                <div
                  className="h-full bg-rose-pink rounded-full transition-all"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 pt-3">
            <Button
              type="button"
              size="sm"
              onClick={() => setReaderState({ book, spread: 0 })}
              className="flex-1 bg-rose-pink text-white hover:bg-rose-pink/90 rounded-xl h-10 text-xs font-bold uppercase tracking-widest shadow-md"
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
              imageUrl={cover.imageUrl}
              variant="icon"
              className="h-10 w-10 shrink-0"
            />
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-pearl-white">
      <FloatingPetals />
      <Navbar />

      <main className="relative pt-36 pb-28">
        <div className="container mx-auto px-6 md:px-12 max-w-7xl space-y-16">
          {/* Header Hero */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center space-y-6 max-w-4xl mx-auto"
          >
            <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-rose-pink/10 text-rose-pink text-[10px] font-bold uppercase tracking-[0.35em] border border-rose-pink/20">
              <Library className="w-3.5 h-3.5" /> Personal Reading Sanctuary
            </div>
            <h1 className="font-headline text-5xl md:text-7xl text-foreground leading-tight">
              My <span className="italic text-rose-pink">Library</span> &amp; Free Flipbooks
            </h1>
            <p className="text-xl text-muted-foreground font-headline italic leading-relaxed max-w-2xl mx-auto">
              Save your favorite PETALS storybooks, turn through illustrated flipbooks, and enjoy our curated collection of free fantasy tales.
            </p>

            {/* Quick Stats Bar */}
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <div className="px-5 py-2.5 rounded-2xl bg-white/70 border border-rose-pink/15 text-xs font-bold uppercase tracking-widest text-foreground flex items-center gap-2 shadow-sm">
                <Gift className="w-4 h-4 text-emerald-600" /> {FREE_BOOKS.length} Free Complete Books
              </div>
              <div className="px-5 py-2.5 rounded-2xl bg-white/70 border border-rose-pink/15 text-xs font-bold uppercase tracking-widest text-foreground flex items-center gap-2 shadow-sm">
                <CheckCircle2 className="w-4 h-4 text-rose-pink" /> {hydrated ? savedBooks.length : 0} Saved on Shelf
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={handleSaveAllFree}
                className="rounded-2xl border-rose-pink/30 text-rose-pink hover:bg-rose-pink hover:text-white text-xs font-bold uppercase tracking-widest h-10 px-5"
              >
                <Sparkles className="w-3.5 h-3.5 mr-2" /> Save All Free Stories
              </Button>
            </div>
          </motion.div>

          {/* Continue Reading Spotlight */}
          {recentRead && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-morphism rounded-[3rem] p-6 md:p-10 border border-rose-pink/20 shadow-xl flex flex-col md:flex-row items-center justify-between gap-8"
            >
              <div className="flex items-center gap-6">
                <div className="relative w-20 h-28 rounded-xl overflow-hidden shadow-lg shrink-0 border-2 border-white">
                  {getBookImage(recentRead.book.id).imageUrl && (
                    <Image
                      src={getBookImage(recentRead.book.id).imageUrl}
                      alt={recentRead.book.title}
                      fill
                      className="object-cover"
                    />
                  )}
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.25em] text-rose-pink">
                    <Clock className="w-3.5 h-3.5" /> Continue Flipbook
                  </div>
                  <h2 className="font-headline text-2xl md:text-3xl text-foreground">
                    {recentRead.book.title}
                  </h2>
                  <p className="text-sm font-headline italic text-muted-foreground">
                    Spread {recentRead.prog.currentPage + 1} of {recentRead.prog.totalPages} •{' '}
                    {recentRead.book.subtitle}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                <Button
                  type="button"
                  onClick={() =>
                    setReaderState({
                      book: recentRead.book,
                      spread: recentRead.prog.currentPage,
                    })
                  }
                  className="flex-1 md:flex-initial bg-rose-pink text-white hover:bg-rose-pink/90 rounded-full px-8 h-12 text-xs font-bold uppercase tracking-widest shadow-lg shadow-rose-pink/25"
                >
                  <BookOpen className="mr-2 w-4 h-4" /> Resume Reading
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="rounded-full px-6 h-12 border-rose-pink/30 text-rose-pink hover:bg-rose-pink/5 text-xs font-bold uppercase tracking-widest"
                >
                  <Link href={`/books/${recentRead.book.id}`}>
                    Story Details <ArrowRight className="ml-2 w-4 h-4" />
                  </Link>
                </Button>
              </div>
            </motion.div>
          )}

          {/* Main Tabs */}
          <Tabs defaultValue="free" className="space-y-10">
            <div className="flex justify-center">
              <TabsList className="bg-rose-pink/10 rounded-full p-1.5 h-auto flex flex-wrap justify-center gap-1 border border-rose-pink/15">
                <TabsTrigger
                  value="free"
                  className="rounded-full px-6 py-3 text-xs font-bold uppercase tracking-widest data-[state=active]:bg-rose-pink data-[state=active]:text-white"
                >
                  <Gift className="w-4 h-4 mr-2" /> Complimentary Collection ({hydrated ? savedBooks.length : 0})
                </TabsTrigger>
                <TabsTrigger
                  value="saved"
                  className="rounded-full px-6 py-3 text-xs font-bold uppercase tracking-widest data-[state=active]:bg-rose-pink data-[state=active]:text-white"
                >
                  <Library className="w-4 h-4 mr-2" /> All Free Editions ({FREE_BOOKS.length})
                </TabsTrigger>
                <TabsTrigger
                  value="illustrated"
                  className="rounded-full px-6 py-3 text-xs font-bold uppercase tracking-widest data-[state=active]:bg-rose-pink data-[state=active]:text-white"
                >
                  <Images className="w-4 h-4 mr-2" /> Stories with Illustrations
                </TabsTrigger>
              </TabsList>
            </div>

            {/* Complimentary Reader Collection Tab (populated via Add to My Library) */}
            <TabsContent value="free" className="space-y-8">
              <div className="text-center space-y-2 max-w-2xl mx-auto">
                <h2 className="font-headline text-3xl md:text-4xl text-foreground">
                  Complimentary Reader Collection
                </h2>
                <p className="font-headline italic text-lg text-muted-foreground">
                  Books you add from our Books catalog appear here ready to read in the interactive flipbook reader.
                </p>
              </div>
              {!hydrated ? (
                <div className="text-center py-16 text-muted-foreground font-headline italic text-xl">
                  Opening your enchanted bookshelf...
                </div>
              ) : savedBooks.length === 0 ? (
                <div className="glass-morphism rounded-[3rem] p-12 md:p-20 text-center space-y-6 max-w-2xl mx-auto">
                  <div className="w-16 h-16 rounded-full bg-rose-pink/10 text-rose-pink flex items-center justify-center mx-auto">
                    <Library className="w-8 h-8" />
                  </div>
                  <h3 className="font-headline text-3xl text-foreground">
                    Your Collection Is Waiting for Stories
                  </h3>
                  <p className="font-headline italic text-lg text-muted-foreground">
                    Click &ldquo;Add to My Library&rdquo; on any book in the Books page to add it straight into your Complimentary Reader Collection.
                  </p>
                  <div className="flex flex-wrap justify-center gap-4">
                    <Button
                      asChild
                      className="bg-rose-pink text-white rounded-full px-8 h-12 text-xs font-bold uppercase tracking-widest"
                    >
                      <Link href="/books">Browse Books</Link>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleSaveAllFree}
                      className="rounded-full px-8 h-12 border-rose-pink text-rose-pink text-xs font-bold uppercase tracking-widest"
                    >
                      <Gift className="mr-2 w-4 h-4" /> Add All Free Stories
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                  {savedBooks.map((book, idx) => renderBookCard(book, idx))}
                </div>
              )}
            </TabsContent>

            {/* All Free Editions Tab */}
            <TabsContent value="saved" className="space-y-8">
              <div className="text-center space-y-2 max-w-2xl mx-auto">
                <h2 className="font-headline text-3xl md:text-4xl text-foreground">
                  Complete Free Stories Catalog
                </h2>
                <p className="font-headline italic text-lg text-muted-foreground">
                  Browse every complimentary illustrated story and interactive flipbook available at PETALS.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {FREE_BOOKS.map((book, idx) => renderBookCard(book, idx))}
              </div>
            </TabsContent>

            {/* Illustrated Stories Tab */}
            <TabsContent value="illustrated" className="space-y-8">
              <div className="text-center space-y-2 max-w-2xl mx-auto">
                <h2 className="font-headline text-3xl md:text-4xl text-foreground">
                  Illustrated Story Spreads
                </h2>
                <p className="font-headline italic text-lg text-muted-foreground">
                  Step straight into any illustrated chapter inside our interactive flipbook reader.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {illustratedHighlights.map(({ book, page, illustration }, i) => (
                  <motion.div
                    key={`${book.id}-${page.pageNumber}`}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: (i % 4) * 0.06 }}
                    className="glass-morphism rounded-[2.5rem] overflow-hidden border border-white/60 shadow-xl grid grid-cols-1 sm:grid-cols-12 group hover:shadow-2xl transition-all"
                  >
                    <div className="sm:col-span-5 relative min-h-[240px]">
                      {illustration.imageUrl && (
                        <Image
                          src={illustration.imageUrl}
                          alt={page.illustrationCaption}
                          fill
                          className="object-cover transition-transform duration-700 group-hover:scale-105"
                          data-ai-hint={illustration.imageHint}
                        />
                      )}
                    </div>
                    <div className="sm:col-span-7 p-6 md:p-8 flex flex-col justify-between space-y-4 bg-white/50">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-rose-pink">
                            {book.title}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 text-[9px] font-bold uppercase tracking-widest">
                            Free
                          </span>
                        </div>
                        <h3 className="font-headline text-2xl text-foreground">
                          {page.chapterTitle}
                        </h3>
                        <p className="font-headline italic text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                          {page.text}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <Button
                          type="button"
                          size="sm"
                          onClick={() =>
                            setReaderState({ book, spread: page.pageNumber })
                          }
                          className="bg-rose-pink text-white hover:bg-rose-pink/90 rounded-full px-6 h-10 text-xs font-bold uppercase tracking-widest"
                        >
                          <BookOpen className="mr-2 w-3.5 h-3.5" /> Read Chapter
                        </Button>
                        <Link
                          href={`/books/${book.id}`}
                          className="text-xs font-bold uppercase tracking-widest text-rose-pink hover:underline"
                        >
                          Full Book
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {readerState.book && (
        <FlipbookReader
          book={readerState.book}
          coverUrl={getBookImage(readerState.book.id).imageUrl}
          initialSpread={readerState.spread}
          open={Boolean(readerState.book)}
          onOpenChange={(isOpen) => {
            if (!isOpen) setReaderState({ book: null, spread: 0 });
          }}
        />
      )}

      <Footer />
    </div>
  );
}
