"use client";

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Sun,
  Moon,
  ShoppingBag,
  Library,
  Quote,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { getBookImage, type BookItem } from '@/lib/books-data';
import { useLibrary } from '@/hooks/use-library';
import { SaveToLibraryButton } from '@/components/Petals/SaveToLibraryButton';
import { BookShareButton } from '@/components/Petals/BookShareButton';
import { cn } from '@/lib/utils';

interface FlipbookReaderProps {
  book: BookItem;
  coverUrl: string;
  initialSpread?: number;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactNode;
}

export function FlipbookReader({
  book,
  coverUrl,
  initialSpread = 0,
  open: controlledOpen,
  onOpenChange,
  trigger,
}: FlipbookReaderProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;

  const setOpen = useCallback(
    (next: boolean) => {
      if (!isControlled) setInternalOpen(next);
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange]
  );

  const totalSpreads = book.storyPages.length + 2; // 0 = Cover, 1..N = Story Pages, N+1 = Closing
  const [spreadIndex, setSpreadIndex] = useState(initialSpread);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [eveningMode, setEveningMode] = useState(false);

  const { hydrated, progress, updateProgress } = useLibrary();
  const progressRef = useRef(progress);
  progressRef.current = progress;
  const updateProgressRef = useRef(updateProgress);
  updateProgressRef.current = updateProgress;
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (open && hydrated) {
      if (!wasOpenRef.current || initialSpread > 0) {
        if (initialSpread > 0) {
          setSpreadIndex(Math.min(initialSpread, totalSpreads - 1));
        } else {
          const savedEntry = progressRef.current[book.id];
          if (savedEntry) {
            const savedPage = savedEntry.currentPage;
            setSpreadIndex(
              savedPage >= 0 && savedPage < totalSpreads ? savedPage : 0
            );
          } else {
            setSpreadIndex(0);
          }
        }
        wasOpenRef.current = true;
      }
    } else if (!open) {
      wasOpenRef.current = false;
    }
  }, [open, initialSpread, hydrated, book.id, totalSpreads]);

  useEffect(() => {
    if (open && hydrated) {
      updateProgressRef.current(book.id, spreadIndex, totalSpreads);
    }
  }, [open, hydrated, book.id, spreadIndex, totalSpreads]);

  const goNext = useCallback(() => {
    setDirection(1);
    setSpreadIndex((prev) => Math.min(prev + 1, totalSpreads - 1));
  }, [totalSpreads]);

  const goPrev = useCallback(() => {
    setDirection(-1);
    setSpreadIndex((prev) => Math.max(prev - 1, 0));
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, goNext, goPrev]);

  const activeStoryPage =
    spreadIndex >= 1 && spreadIndex <= book.storyPages.length
      ? book.storyPages[spreadIndex - 1]
      : null;

  const activeIllustration = activeStoryPage
    ? getBookImage(activeStoryPage.illustrationId)
    : null;

  const paperBg = eveningMode
    ? 'bg-[#22191C] text-[#F9EFE9] border-[#49363B]'
    : 'bg-[#FFFDF9] text-foreground border-rose-pink/20';

  const mutedText = eveningMode ? 'text-[#C8B2B6]' : 'text-muted-foreground';

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger ? (
        <DialogTrigger asChild>{trigger}</DialogTrigger>
      ) : !isControlled ? (
        <DialogTrigger asChild>
          <Button className="bg-rose-pink text-white hover:bg-rose-pink/90 rounded-full px-8 h-12 text-xs font-bold uppercase tracking-widest shadow-xl shadow-rose-pink/25">
            <BookOpen className="mr-2 w-4 h-4" /> Open Flipbook
          </Button>
        </DialogTrigger>
      ) : null}

      <DialogContent
        className={cn(
          'max-w-6xl w-[95vw] p-0 overflow-hidden border shadow-2xl rounded-[2.5rem]',
          eveningMode ? 'bg-[#161012] border-[#3A292E]' : 'bg-pearl-white border-rose-pink/20'
        )}
      >
        <DialogTitle className="sr-only">{book.title} — Illustrated Flipbook</DialogTitle>
        <DialogDescription className="sr-only">
          Interactive illustrated flipbook reader for {book.title}. Use arrow keys or page buttons to turn pages.
        </DialogDescription>

        {/* Top Toolbar */}
        <div
          className={cn(
            'flex flex-wrap items-center justify-between gap-4 px-6 md:px-10 py-4 border-b pr-14',
            eveningMode ? 'border-white/10 bg-[#1B1316]' : 'border-rose-pink/15 bg-white/70 backdrop-blur-md'
          )}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span
              className={cn(
                'px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest shrink-0',
                book.isFree
                  ? 'bg-emerald-500/15 text-emerald-700 border border-emerald-500/25'
                  : 'bg-rose-pink/15 text-rose-pink border border-rose-pink/25'
              )}
            >
              {book.isFree ? 'Free Full Edition' : 'Free Sample Flipbook'}
            </span>
            <h3
              className={cn(
                'font-headline text-lg md:text-xl truncate',
                eveningMode ? 'text-[#FFF6F0]' : 'text-foreground'
              )}
            >
              {book.title}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setEveningMode((v) => !v)}
              aria-label="Toggle reading theme"
              title={eveningMode ? 'Switch to Daylight Pearl' : 'Switch to Evening Mode'}
              className={cn(
                'rounded-full h-9 w-9',
                eveningMode ? 'text-[#F5D76E] hover:bg-white/10' : 'text-rose-pink hover:bg-rose-pink/10'
              )}
            >
              {eveningMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>

            <SaveToLibraryButton
              bookId={book.id}
              bookTitle={book.title}
              variant="icon"
              className="h-9 w-9 rounded-full"
            />

            <BookShareButton
              book={book}
              imageUrl={coverUrl}
              variant="icon"
              className="h-9 w-9 rounded-full"
            />
          </div>
        </div>

        {/* Flipbook Stage */}
        <div className="p-4 sm:p-6 md:p-10">
          <div className="relative mx-auto max-w-5xl [perspective:2000px]">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={spreadIndex}
                custom={direction}
                initial={{
                  opacity: 0,
                  rotateY: direction > 0 ? 12 : -12,
                  scale: 0.98,
                }}
                animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                exit={{
                  opacity: 0,
                  rotateY: direction > 0 ? -12 : 12,
                  scale: 0.98,
                }}
                transition={{ duration: 0.42, ease: 'easeInOut' }}
                className={cn(
                  'relative grid grid-cols-1 md:grid-cols-2 min-h-[500px] md:min-h-[560px] rounded-[2rem] overflow-hidden border shadow-[0_30px_80px_-20px_rgba(80,40,30,0.3)]',
                  paperBg
                )}
              >
                {/* Center Book Spine Shadow (Desktop) */}
                <div className="hidden md:block pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-8 bg-gradient-to-r from-transparent via-black/10 to-transparent z-20" />

                {/* SPREAD 0: COVER */}
                {spreadIndex === 0 && (
                  <>
                    <div className="p-8 md:p-12 flex flex-col justify-between space-y-6 border-b md:border-b-0 md:border-r border-rose-pink/15">
                      <div className="space-y-4">
                        <div className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.3em] text-rose-pink">
                          <Sparkles className="w-3.5 h-3.5" /> PETALS Illustrated Flipbook
                        </div>
                        <h2 className="font-headline text-3xl md:text-5xl leading-tight">
                          {book.title}
                        </h2>
                        <p className="font-headline italic text-xl text-rose-pink">
                          {book.subtitle}
                        </p>
                      </div>

                      <div className="space-y-4">
                        <p className={cn('font-headline italic text-base md:text-lg leading-relaxed', mutedText)}>
                          {book.fullSynopsis}
                        </p>
                        <div className="flex flex-wrap gap-2 pt-2">
                          {book.themes.map((theme) => (
                            <span
                              key={theme}
                              className="px-3 py-1 rounded-full text-[11px] bg-rose-pink/10 text-rose-pink font-medium"
                            >
                              {theme}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-rose-pink/15">
                        <span className={cn('text-xs font-bold uppercase tracking-widest', mutedText)}>
                          {book.storyPages.length} Illustrated Spreads
                        </span>
                        <Button
                          type="button"
                          onClick={goNext}
                          className="bg-rose-pink text-white hover:bg-rose-pink/90 rounded-full px-6 h-10 text-xs font-bold uppercase tracking-widest"
                        >
                          Open Story <ChevronRight className="ml-1.5 w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    <div className="p-8 md:p-12 flex items-center justify-center bg-rose-pink/5">
                      <div className="relative w-full max-w-[300px] aspect-[3/4] rounded-[1.75rem] overflow-hidden shadow-2xl border-4 border-white/80">
                        {coverUrl && (
                          <Image
                            src={coverUrl}
                            alt={book.title}
                            fill
                            className="object-cover"
                          />
                        )}
                      </div>
                    </div>
                  </>
                )}

                {/* SPREADS 1..N: ILLUSTRATED STORY PAGES */}
                {activeStoryPage && (
                  <>
                    {/* Left Page: Framed Illustration */}
                    <div className="p-6 md:p-10 flex flex-col justify-between bg-rose-pink/5 border-b md:border-b-0 md:border-r border-rose-pink/15">
                      <div className="relative flex-1 min-h-[260px] md:min-h-[380px] rounded-[1.5rem] overflow-hidden shadow-xl border-4 border-white/70">
                        {activeIllustration?.imageUrl && (
                          <Image
                            src={activeIllustration.imageUrl}
                            alt={activeStoryPage.illustrationCaption}
                            fill
                            className="object-cover"
                          />
                        )}
                      </div>
                      <p className={cn('text-center font-headline italic text-xs md:text-sm pt-4', mutedText)}>
                        {activeStoryPage.illustrationCaption}
                      </p>
                    </div>

                    {/* Right Page: Story Prose */}
                    <div className="p-8 md:p-12 flex flex-col justify-between">
                      <div className="space-y-6">
                        <div className="space-y-2">
                          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-rose-pink">
                            {book.title}
                          </span>
                          <h3 className="font-headline text-2xl md:text-3xl leading-snug">
                            {activeStoryPage.chapterTitle}
                          </h3>
                          <div className="h-0.5 w-16 bg-rose-pink/30 rounded-full" />
                        </div>

                        <p className="font-headline text-lg md:text-xl leading-relaxed first-letter:text-5xl first-letter:font-bold first-letter:text-rose-pink first-letter:mr-2 first-letter:float-left first-letter:leading-none">
                          {activeStoryPage.text}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-6 border-t border-rose-pink/15 text-[11px] font-bold uppercase tracking-widest">
                        <div className="flex flex-col leading-tight text-rose-pink">
                          <span>PETALS</span>
                          <span className="text-[8px] tracking-[0.25em] opacity-75">CREATIVE STUDIO</span>
                        </div>
                        <span className={mutedText}>
                          Page {activeStoryPage.pageNumber} of {book.storyPages.length}
                        </span>
                      </div>
                    </div>
                  </>
                )}

                {/* FINAL SPREAD: CLOSING SANCTUARY */}
                {spreadIndex === totalSpreads - 1 && (
                  <>
                    <div className="p-8 md:p-12 flex flex-col justify-center space-y-6 bg-rose-pink/5 border-b md:border-b-0 md:border-r border-rose-pink/15">
                      <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-rose-pink">
                        <Quote className="w-4 h-4" /> Words to Keep
                      </div>
                      <p className="font-headline italic text-2xl md:text-3xl leading-relaxed">
                        {book.excerpt}
                      </p>
                      <div className="h-px w-20 bg-rose-pink/30" />
                      <p className={cn('font-headline italic text-base', mutedText)}>
                        {book.isFree
                          ? 'Thank you for reading this free illustrated edition from PETALS Creative Studio.'
                          : 'You have reached the end of the free illustrated sample. Unlock the complete edition or save this story to your library.'}
                      </p>
                    </div>

                    <div className="p-8 md:p-12 flex flex-col justify-center items-center text-center space-y-6">
                      <div className="w-16 h-16 rounded-full bg-rose-pink/10 text-rose-pink flex items-center justify-center">
                        <Sparkles className="w-8 h-8" />
                      </div>
                      <div className="space-y-2">
                        <h3 className="font-headline text-3xl">
                          {book.isFree ? 'Story Complete' : 'Continue the Adventure'}
                        </h3>
                        <p className={cn('font-headline italic text-base max-w-sm', mutedText)}>
                          Save this story to your personal shelf or share a formatted card with friends.
                        </p>
                      </div>

                      <div className="flex flex-wrap justify-center gap-3 w-full">
                        <SaveToLibraryButton
                          bookId={book.id}
                          bookTitle={book.title}
                          variant="outline"
                        />
                        <BookShareButton
                          book={book}
                          imageUrl={coverUrl}
                          variant="default"
                        />
                      </div>

                      <div className="flex flex-wrap justify-center gap-4 pt-2">
                        <Button asChild variant="link" className="text-rose-pink text-xs font-bold uppercase tracking-widest">
                          <Link href="/library" onClick={() => setOpen(false)}>
                            <Library className="w-4 h-4 mr-1.5" /> Visit My Library
                          </Link>
                        </Button>
                        {!book.isFree && (
                          <Button asChild variant="link" className="text-rose-pink text-xs font-bold uppercase tracking-widest">
                            <a href={book.amazonUrl} target="_blank" rel="noopener noreferrer">
                              <ShoppingBag className="w-4 h-4 mr-1.5" /> Full Edition
                            </a>
                          </Button>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Bottom Flipbook Controls */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 max-w-5xl mx-auto">
            <Button
              type="button"
              variant="outline"
              onClick={goPrev}
              disabled={spreadIndex === 0}
              className="rounded-full px-6 h-10 border-rose-pink/30 text-rose-pink hover:bg-rose-pink hover:text-white text-xs font-bold uppercase tracking-widest disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4 mr-1.5" /> Previous
            </Button>

            {/* Page Jump Dots */}
            <div className="flex items-center gap-2">
              {Array.from({ length: totalSpreads }).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Go to spread ${idx + 1}`}
                  onClick={() => {
                    setDirection(idx >= spreadIndex ? 1 : -1);
                    setSpreadIndex(idx);
                  }}
                  className={cn(
                    'h-2.5 rounded-full transition-all',
                    idx === spreadIndex
                      ? 'w-8 bg-rose-pink'
                      : 'w-2.5 bg-rose-pink/25 hover:bg-rose-pink/50'
                  )}
                />
              ))}
            </div>

            <Button
              type="button"
              variant="default"
              onClick={goNext}
              disabled={spreadIndex === totalSpreads - 1}
              className="rounded-full px-6 h-10 bg-rose-pink text-white hover:bg-rose-pink/90 text-xs font-bold uppercase tracking-widest disabled:opacity-40"
            >
              Next <ChevronRight className="w-4 h-4 ml-1.5" />
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
