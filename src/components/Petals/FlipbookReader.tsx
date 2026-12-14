"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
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
  Maximize2,
  Minimize2,
  X,
  Volume2,
  Square,
  PanelTop,
  Expand,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getBookImage, hasVerifiedAmazonUrl, type BookItem, type StoryPage } from '@/lib/books-data';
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

type ReaderViewItem =
  | {
      key: string;
      kind: 'cover';
      spreadIndex: number;
      label: string;
    }
  | {
      key: string;
      kind: 'story-spread';
      spreadIndex: number;
      page: StoryPage;
      layout: 'illustrated' | 'picture' | 'reading';
      label: string;
    }
  | {
      key: string;
      kind: 'story-art';
      spreadIndex: number;
      page: StoryPage;
      label: string;
    }
  | {
      key: string;
      kind: 'story-text';
      spreadIndex: number;
      page: StoryPage;
      label: string;
    }
  | {
      key: string;
      kind: 'closing';
      spreadIndex: number;
      label: string;
    };

// Remember the user's selected reading mode during the current session
let sessionDistractionFree = true;

function resolvePageIllustration(page: StoryPage): { url: string; hint: string } {
  if (page.illustrationUrl && page.illustrationUrl.trim().length > 0) {
    return {
      url: page.illustrationUrl,
      hint: page.illustrationCaption || page.chapterTitle,
    };
  }
  const found = getBookImage(page.illustrationId);
  return {
    url: found.imageUrl,
    hint: found.imageHint,
  };
}

function resolvePageLayout(
  book: BookItem,
  page: StoryPage
): 'illustrated' | 'picture' | 'reading' {
  const { url } = resolvePageIllustration(page);
  const hasArt = Boolean(url);
  const hasText = Boolean(page.text && page.text.trim().length > 0);

  if (book.bookType === 'picture' || (hasArt && !hasText)) {
    return 'picture';
  }
  if (book.bookType === 'reading' || (!hasArt && hasText)) {
    return 'reading';
  }
  return 'illustrated';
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

  const [viewport, setViewport] = useState<{ width: number; height: number }>({
    width: 1366,
    height: 768,
  });

  useEffect(() => {
    const update = () => {
      setViewport({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  // Two-page spread on laptops, desktops, and wide landscape tablets; single-page on portrait tablets & phones
  const isTwoPage = viewport.width >= 900 && viewport.height >= 500;

  const views = useMemo<ReaderViewItem[]>(() => {
    const items: ReaderViewItem[] = [
      {
        key: 'cover',
        kind: 'cover',
        spreadIndex: 0,
        label: 'Cover',
      },
    ];

    book.storyPages.forEach((page, idx) => {
      const spreadIdx = idx + 1;
      const layout = resolvePageLayout(book, page);
      const totalPagesCount = book.storyPages.length;

      if (isTwoPage) {
        items.push({
          key: `spread-${spreadIdx}`,
          kind: 'story-spread',
          spreadIndex: spreadIdx,
          page,
          layout,
          label: `Page ${page.pageNumber} of ${totalPagesCount}`,
        });
      } else {
        if (layout === 'picture') {
          items.push({
            key: `art-${spreadIdx}`,
            kind: 'story-art',
            spreadIndex: spreadIdx,
            page,
            label: `Page ${page.pageNumber} of ${totalPagesCount}`,
          });
        } else if (layout === 'reading') {
          items.push({
            key: `text-${spreadIdx}`,
            kind: 'story-text',
            spreadIndex: spreadIdx,
            page,
            label: `Page ${page.pageNumber} of ${totalPagesCount}`,
          });
        } else {
          items.push({
            key: `art-${spreadIdx}`,
            kind: 'story-art',
            spreadIndex: spreadIdx,
            page,
            label: `Page ${page.pageNumber} of ${totalPagesCount} • Illustration`,
          });
          items.push({
            key: `text-${spreadIdx}`,
            kind: 'story-text',
            spreadIndex: spreadIdx,
            page,
            label: `Page ${page.pageNumber} of ${totalPagesCount} • Story`,
          });
        }
      }
    });

    items.push({
      key: 'closing',
      kind: 'closing',
      spreadIndex: totalSpreads - 1,
      label: book.isFree ? 'Story Complete' : 'Sample Complete',
    });

    return items;
  }, [book, isTwoPage, totalSpreads]);

  const [viewIndex, setViewIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [eveningMode, setEveningMode] = useState(false);
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Reading mode & auto-hide state
  const [distractionFree, setDistractionFree] = useState<boolean>(sessionDistractionFree);
  const [controlsVisible, setControlsVisible] = useState<boolean>(!sessionDistractionFree);
  const hideTimerRef = useRef<number | null>(null);
  const isHoveringToolbarRef = useRef(false);

  const readerContainerRef = useRef<HTMLDivElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const lastMouseMoveRevealRef = useRef<number>(0);

  const { hydrated, progress, updateProgress } = useLibrary();
  const progressRef = useRef(progress);
  progressRef.current = progress;
  const updateProgressRef = useRef(updateProgress);
  updateProgressRef.current = updateProgress;
  const wasOpenRef = useRef(false);
  const lastInitialSpreadRef = useRef(initialSpread);

  const clearHideTimer = useCallback(() => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  const scheduleHide = useCallback(() => {
    clearHideTimer();
    if (!distractionFree || isHoveringToolbarRef.current) return;
    hideTimerRef.current = window.setTimeout(() => {
      if (!isHoveringToolbarRef.current) {
        setControlsVisible(false);
      }
    }, 2600);
  }, [clearHideTimer, distractionFree]);

  const revealControlsTemporarily = useCallback(() => {
    if (!distractionFree) {
      setControlsVisible(true);
      clearHideTimer();
      return;
    }
    setControlsVisible(true);
    scheduleHide();
  }, [distractionFree, clearHideTimer, scheduleHide]);

  const toggleReadingMode = useCallback(() => {
    setDistractionFree((prev) => {
      const next = !prev;
      sessionDistractionFree = next;
      clearHideTimer();
      isHoveringToolbarRef.current = false;
      if (next) {
        // Switching to Distraction-Free: hide bars cleanly after toggle
        setControlsVisible(false);
      } else {
        // Switching to Normal Mode: keep controls docked & visible
        setControlsVisible(true);
      }
      return next;
    });
  }, [clearHideTimer]);

  // Sync mode when opening
  useEffect(() => {
    isHoveringToolbarRef.current = false;
    if (open) {
      setDistractionFree(sessionDistractionFree);
      setControlsVisible(!sessionDistractionFree);
      clearHideTimer();
    } else {
      clearHideTimer();
    }
    return () => clearHideTimer();
  }, [open, clearHideTimer]);

  const findFirstViewForSpread = useCallback(
    (targetSpread: number, list: ReaderViewItem[]) => {
      const clamped = Math.max(0, Math.min(targetSpread, totalSpreads - 1));
      const idx = list.findIndex((item) => item.spreadIndex === clamped);
      return idx >= 0 ? idx : 0;
    },
    [totalSpreads]
  );

  // Restore saved or initial spread when opening (or when initialSpread explicitly changes)
  useEffect(() => {
    if (open && hydrated) {
      const spreadPropChanged = lastInitialSpreadRef.current !== initialSpread;
      if (!wasOpenRef.current || (spreadPropChanged && initialSpread > 0)) {
        let targetSpread = 0;
        if (initialSpread > 0) {
          targetSpread = Math.min(initialSpread, totalSpreads - 1);
        } else {
          const savedEntry = progressRef.current[book.id];
          if (savedEntry && savedEntry.currentPage >= 0 && savedEntry.currentPage < totalSpreads) {
            targetSpread = savedEntry.currentPage;
          }
        }
        setViewIndex(findFirstViewForSpread(targetSpread, views));
        wasOpenRef.current = true;
        lastInitialSpreadRef.current = initialSpread;
      }
    } else if (!open) {
      wasOpenRef.current = false;
      lastInitialSpreadRef.current = initialSpread;
    }
  }, [open, initialSpread, hydrated, book.id, totalSpreads, views, findFirstViewForSpread]);

  // Keep viewIndex valid if viewport switches between single-page and two-page
  const activeSpreadRef = useRef(0);
  const activeView = views[Math.min(viewIndex, views.length - 1)] || views[0];
  activeSpreadRef.current = activeView.spreadIndex;

  const prevIsTwoPageRef = useRef(isTwoPage);
  useEffect(() => {
    if (prevIsTwoPageRef.current !== isTwoPage) {
      prevIsTwoPageRef.current = isTwoPage;
      setViewIndex(findFirstViewForSpread(activeSpreadRef.current, views));
    }
  }, [isTwoPage, views, findFirstViewForSpread]);

  // Persist reading progress
  useEffect(() => {
    if (open && hydrated && activeView) {
      updateProgressRef.current(book.id, activeView.spreadIndex, totalSpreads);
    }
  }, [open, hydrated, book.id, activeView, totalSpreads]);

  // Speech synthesis availability & cleanup
  useEffect(() => {
    setSpeechSupported(typeof window !== 'undefined' && 'speechSynthesis' in window);
  }, []);

  const stopSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  useEffect(() => {
    if (!open) {
      stopSpeech();
    }
    return () => {
      stopSpeech();
    };
  }, [open, stopSpeech]);

  // Stop speech when changing page
  useEffect(() => {
    stopSpeech();
  }, [viewIndex, stopSpeech]);

  // Native browser Fullscreen API sync
  useEffect(() => {
    const handleFsChange = () => {
      setIsNativeFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  useEffect(() => {
    if (!open && document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  }, [open]);

  const toggleNativeFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        const target = readerContainerRef.current || document.documentElement;
        if (target.requestFullscreen) {
          await target.requestFullscreen();
        }
      }
    } catch {
      // Embedded preview iframes may block native fullscreen; reader already occupies 100% of viewport.
    }
  }, []);

  const goNext = useCallback(() => {
    setDirection(1);
    setViewIndex((prev) => Math.min(prev + 1, views.length - 1));
  }, [views.length]);

  const goPrev = useCallback(() => {
    setDirection(-1);
    setViewIndex((prev) => Math.max(prev - 1, 0));
  }, []);

  // Keyboard navigation
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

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

  const toggleReadAloud = useCallback(() => {
    if (!speechSupported) return;
    if (isSpeaking) {
      stopSpeech();
      return;
    }

    let textToRead = '';
    if (activeView.kind === 'cover') {
      textToRead = `${book.title}. ${book.subtitle}. ${book.fullSynopsis}`;
    } else if (
      activeView.kind === 'story-spread' ||
      activeView.kind === 'story-text' ||
      activeView.kind === 'story-art'
    ) {
      const p = activeView.page;
      textToRead = p.text?.trim()
        ? `${p.chapterTitle}. ${p.text}`
        : `${p.chapterTitle}. ${p.illustrationCaption}`;
    } else if (activeView.kind === 'closing') {
      textToRead = book.excerpt;
    }

    if (!textToRead.trim()) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.rate = 0.92;
    utterance.pitch = 1.04;
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(
      (v) =>
        v.lang.startsWith('en') &&
        (v.localService || /natural|samantha|aria|google/i.test(v.name))
    );
    if (preferredVoice) utterance.voice = preferredVoice;

    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }, [speechSupported, isSpeaking, stopSpeech, activeView, book]);

  // Mouse movement detection for Distraction-Free Mode
  const handleReaderMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!distractionFree) return;
      const now = Date.now();
      const inEdgeZone =
        e.clientY <= 88 || e.clientY >= window.innerHeight - 96;

      if (inEdgeZone) {
        revealControlsTemporarily();
        lastMouseMoveRevealRef.current = now;
        return;
      }

      // Throttle general mouse movement reveals to avoid jitter while resetting inactivity timer when visible
      if (controlsVisible) {
        if (now - lastMouseMoveRevealRef.current > 250) {
          lastMouseMoveRevealRef.current = now;
          scheduleHide();
        }
      } else if (now - lastMouseMoveRevealRef.current > 350) {
        lastMouseMoveRevealRef.current = now;
        revealControlsTemporarily();
      }
    },
    [distractionFree, controlsVisible, revealControlsTemporarily, scheduleHide]
  );

  // Touch swipe + tap-to-toggle-controls
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (
      target?.closest('button, a, input, textarea, select, [data-no-swipe="true"]')
    ) {
      touchStartRef.current = null;
      return;
    }
    const touch = e.changedTouches[0];
    if (!touch) return;
    touchStartRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      time: Date.now(),
    };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!touchStartRef.current) return;
    const touch = e.changedTouches[0];
    if (!touch) return;

    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    const dt = Date.now() - touchStartRef.current.time;
    touchStartRef.current = null;

    // Horizontal swipe -> turn page
    if (dt < 700 && Math.abs(dx) >= 50 && Math.abs(dx) >= Math.abs(dy) * 1.4) {
      if (dx < 0) {
        goNext();
      } else {
        goPrev();
      }
      return;
    }

    // Tap on screen -> toggle temporary controls in Distraction-Free Mode
    if (
      distractionFree &&
      dt < 300 &&
      Math.abs(dx) < 12 &&
      Math.abs(dy) < 12
    ) {
      if (controlsVisible) {
        clearHideTimer();
        setControlsVisible(false);
      } else {
        revealControlsTemporarily();
      }
    }
  };

  // Desktop click on neutral book stage to reveal/hide controls in Distraction-Free Mode (without interfering with text selection or buttons)
  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!distractionFree) return;
    const target = e.target as HTMLElement | null;
    if (
      target?.closest('button, a, input, textarea, select, [data-no-swipe="true"]')
    ) {
      return;
    }
    const selection = window.getSelection();
    if (selection && selection.toString().length > 0) {
      return;
    }
    if (controlsVisible) {
      clearHideTimer();
      setControlsVisible(false);
    } else {
      revealControlsTemporarily();
    }
  };

  const progressPct =
    views.length > 1
      ? Math.round((viewIndex / (views.length - 1)) * 100)
      : 100;

  const showToolbars = !distractionFree || controlsVisible;

  // Soft PETALS cream, beige, muted sage, and dusty-rose palette
  const backdropClass = eveningMode
    ? 'bg-gradient-to-br from-[#191315] via-[#1F171A] to-[#1A1D19]'
    : 'bg-gradient-to-br from-[#F7F1E7] via-[#F2ECE0] to-[#E6ECE1]';

  const toolbarClass = eveningMode
    ? 'bg-[#21181B]/95 border-white/10 text-[#F8EFE8]'
    : 'bg-[#FBF7F0]/95 border-[#DFD4C2] text-[#3B2E29]';

  const bookSurfaceClass = eveningMode
    ? 'bg-[#281E21] text-[#F8EFE8] border-[#4A383D]'
    : 'bg-[#FFFDF8] text-[#3B2E29] border-[#E4D9C7]';

  const artPageBgClass = eveningMode ? 'bg-[#21191C]' : 'bg-[#F7F2E9]';

  const mutedTextClass = eveningMode ? 'text-[#C8B4B8]' : 'text-[#73645B]';

  const dividerColor = eveningMode ? 'border-white/10' : 'border-[#E6DDD0]';

  const topToolbarContent = (
    <div className="flex items-center justify-between gap-2 sm:gap-4 w-full">
      {/* Left: Book Title & Edition Badge */}
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
        <div className="hidden sm:flex items-center justify-center w-9 h-9 rounded-full bg-[#6E8572]/15 text-[#5E7662] shrink-0">
          <BookOpen className="w-4 h-4" />
        </div>
        <span
          className={cn(
            'hidden md:inline-flex px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest shrink-0 border',
            book.isFree
              ? 'bg-[#6E8572]/15 text-[#4E6652] border-[#6E8572]/30'
              : 'bg-rose-pink/15 text-rose-pink border-rose-pink/25'
          )}
        >
          {book.isFree ? 'Free Full Edition' : 'Free Sample'}
        </span>
        <h2 className="font-headline text-base sm:text-lg md:text-xl font-semibold truncate">
          {book.title}
        </h2>
      </div>

      {/* Right: Mode Toggle + Reader Utility Controls */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {/* Normal vs Distraction-Free Mode Toggle */}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={toggleReadingMode}
          aria-label={
            distractionFree
              ? 'Switch to Normal Mode (keep toolbars visible)'
              : 'Switch to Distraction-Free Mode (auto-hide toolbars)'
          }
          title={
            distractionFree
              ? 'Distraction-Free Mode active — click for Normal Mode'
              : 'Normal Mode active — click for Distraction-Free Mode'
          }
          className={cn(
            'rounded-full h-9 sm:h-10 px-2.5 sm:px-3.5 text-[11px] font-bold uppercase tracking-wider gap-1.5',
            distractionFree
              ? eveningMode
                ? 'border-[#7C9480]/50 bg-[#7C9480]/20 text-[#C5DEC9] hover:bg-[#7C9480]/30'
                : 'border-[#7C9480]/40 bg-[#7C9480]/15 text-[#4A624E] hover:bg-[#7C9480]/25'
              : eveningMode
                ? 'border-white/20 bg-white/5 text-[#F8EFE8] hover:bg-white/10'
                : 'border-[#CFC4B2] bg-white text-[#3B2E29] hover:bg-[#F3ECE0]'
          )}
        >
          {distractionFree ? (
            <>
              <Expand className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Distraction-Free</span>
            </>
          ) : (
            <>
              <PanelTop className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Normal Mode</span>
            </>
          )}
        </Button>

        {speechSupported && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={toggleReadAloud}
            aria-label={isSpeaking ? 'Stop reading aloud' : 'Read this page aloud'}
            title={isSpeaking ? 'Stop Read Aloud' : 'Read Aloud'}
            className={cn(
              'rounded-full h-9 sm:h-10 px-2.5 sm:px-3.5 text-xs font-bold uppercase tracking-wider gap-1.5',
              isSpeaking
                ? 'bg-rose-pink text-white hover:bg-rose-pink/90'
                : eveningMode
                  ? 'text-[#F8EFE8] hover:bg-white/10'
                  : 'text-[#5E7662] hover:bg-[#6E8572]/15'
            )}
          >
            {isSpeaking ? (
              <>
                <Square className="w-3.5 h-3.5 fill-current" />
                <span className="hidden md:inline">Stop</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4" />
                <span className="hidden md:inline">Read Aloud</span>
              </>
            )}
          </Button>
        )}

        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => setEveningMode((v) => !v)}
          aria-label="Toggle daylight or evening reading theme"
          title={eveningMode ? 'Switch to Soft Cream Daylight' : 'Switch to Cozy Evening Mode'}
          className={cn(
            'rounded-full h-9 w-9 sm:h-10 sm:w-10',
            eveningMode
              ? 'text-[#F5D76E] hover:bg-white/10'
              : 'text-rose-pink hover:bg-rose-pink/10'
          )}
        >
          {eveningMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </Button>

        <div className="hidden sm:flex items-center gap-1.5">
          <SaveToLibraryButton
            bookId={book.id}
            bookTitle={book.title}
            book={book}
            variant="icon"
            className="h-9 w-9 sm:h-10 sm:w-10 rounded-full"
          />
          <BookShareButton
            book={book}
            imageUrl={coverUrl}
            variant="icon"
            className="h-9 w-9 sm:h-10 sm:w-10 rounded-full"
          />
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={toggleNativeFullscreen}
          aria-label={isNativeFullscreen ? 'Exit full-screen' : 'Enter full-screen'}
          title={isNativeFullscreen ? 'Exit Full-Screen' : 'Full-Screen'}
          className={cn(
            'rounded-full h-9 w-9 sm:h-10 sm:w-10',
            eveningMode
              ? 'text-[#F8EFE8] hover:bg-white/10'
              : 'text-[#5E7662] hover:bg-[#6E8572]/15'
          )}
        >
          {isNativeFullscreen ? (
            <Minimize2 className="w-4 h-4" />
          ) : (
            <Maximize2 className="w-4 h-4" />
          )}
        </Button>

        <Button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close reader"
          className="rounded-full h-9 sm:h-10 px-3 sm:px-4 bg-rose-pink text-white hover:bg-rose-pink/90 text-xs font-bold uppercase tracking-widest shadow-sm gap-1.5"
        >
          <X className="w-4 h-4" />
          <span className="hidden sm:inline">Close</span>
        </Button>
      </div>
    </div>
  );

  const bottomToolbarContent = (
    <div className="flex items-center justify-between gap-3 sm:gap-6 w-full">
      {/* Large Previous Page Button */}
      <Button
        type="button"
        variant="outline"
        onClick={goPrev}
        disabled={viewIndex === 0}
        className={cn(
          'rounded-full h-11 sm:h-12 px-4 sm:px-6 text-xs sm:text-sm font-bold uppercase tracking-wider shrink-0 disabled:opacity-35',
          eveningMode
            ? 'border-white/20 bg-white/5 text-[#F8EFE8] hover:bg-rose-pink hover:text-white hover:border-rose-pink'
            : 'border-[#CFC4B2] bg-white text-[#4E6652] hover:bg-rose-pink hover:text-white hover:border-rose-pink'
        )}
      >
        <ChevronLeft className="w-5 h-5 sm:mr-1.5" />
        <span className="hidden sm:inline">Previous</span>
      </Button>

      {/* Center: Page Number + Reading Progress Bar */}
      <div className="flex-1 max-w-2xl flex flex-col items-center gap-1.5 min-w-0">
        <div className="w-full flex items-center justify-between gap-2 text-xs font-bold tracking-wide">
          <span
            className={cn(
              'truncate',
              eveningMode ? 'text-[#A9C2AE]' : 'text-[#5E7662]'
            )}
          >
            {activeView.label}
          </span>
          <span className={cn('shrink-0', mutedTextClass)}>
            {viewIndex + 1} / {views.length} ({progressPct}%)
          </span>
        </div>

        {/* Interactive Progress Bar + Page Dots */}
        <div className="w-full flex items-center gap-2">
          <div
            className={cn(
              'relative flex-1 h-2.5 rounded-full overflow-hidden',
              eveningMode ? 'bg-white/10' : 'bg-[#E5DCCD]'
            )}
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Reading progress"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#7C9480] to-rose-pink transition-all duration-300"
              style={{ width: `${Math.max(4, progressPct)}%` }}
            />
          </div>

          {views.length <= 14 && (
            <div className="hidden md:flex items-center gap-1.5 shrink-0">
              {views.map((item, idx) => (
                <button
                  key={item.key}
                  type="button"
                  aria-label={`Jump to ${item.label}`}
                  onClick={() => {
                    setDirection(idx >= viewIndex ? 1 : -1);
                    setViewIndex(idx);
                  }}
                  className={cn(
                    'h-2.5 rounded-full transition-all',
                    idx === viewIndex
                      ? 'w-6 bg-rose-pink'
                      : eveningMode
                        ? 'w-2.5 bg-white/20 hover:bg-white/40'
                        : 'w-2.5 bg-[#CFC4B2] hover:bg-rose-pink/60'
                  )}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Large Next Page Button */}
      <Button
        type="button"
        onClick={goNext}
        disabled={viewIndex >= views.length - 1}
        className="rounded-full h-11 sm:h-12 px-4 sm:px-6 bg-rose-pink text-white hover:bg-rose-pink/90 text-xs sm:text-sm font-bold uppercase tracking-wider shrink-0 shadow-md disabled:opacity-35"
      >
        <span className="hidden sm:inline">Next</span>
        <ChevronRight className="w-5 h-5 sm:ml-1.5" />
      </Button>
    </div>
  );

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      {trigger ? (
        <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>
      ) : !isControlled ? (
        <DialogPrimitive.Trigger asChild>
          <Button className="bg-rose-pink text-white hover:bg-rose-pink/90 rounded-full px-8 h-12 text-xs font-bold uppercase tracking-widest shadow-xl shadow-rose-pink/25">
            <BookOpen className="mr-2 w-4 h-4" /> Open Flipbook
          </Button>
        </DialogPrimitive.Trigger>
      ) : null}

      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          ref={readerContainerRef}
          onMouseMove={handleReaderMouseMove}
          aria-describedby="petals-reader-desc"
          className={cn(
            'fixed inset-0 z-[100] w-screen h-dvh flex flex-col overflow-hidden outline-none select-none',
            backdropClass
          )}
        >
          <DialogPrimitive.Title className="sr-only">
            {book.title} — PETALS Full-Screen Reader
          </DialogPrimitive.Title>
          <DialogPrimitive.Description id="petals-reader-desc" className="sr-only">
            Full-screen interactive children&apos;s storybook reader for {book.title}. Move your mouse to the top or bottom edge, or tap the screen, to reveal reading controls.
          </DialogPrimitive.Description>

          {/* NORMAL MODE: DOCKED TOP TOOLBAR */}
          {!distractionFree && (
            <header
              className={cn(
                'shrink-0 h-14 sm:h-16 px-3 sm:px-6 flex items-center border-b backdrop-blur-md z-30',
                toolbarClass
              )}
            >
              {topToolbarContent}
            </header>
          )}

          {/* DISTRACTION-FREE MODE: FLOATING AUTO-HIDE TOP TOOLBAR */}
          {distractionFree && (
            <AnimatePresence>
              {showToolbars && (
                <motion.header
                  initial={{ opacity: 0, y: -18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -18 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  onMouseEnter={() => {
                    isHoveringToolbarRef.current = true;
                    clearHideTimer();
                  }}
                  onMouseLeave={() => {
                    isHoveringToolbarRef.current = false;
                    scheduleHide();
                  }}
                  className={cn(
                    'absolute top-0 inset-x-0 h-14 sm:h-16 px-3 sm:px-6 flex items-center border-b backdrop-blur-xl shadow-lg z-40',
                    toolbarClass
                  )}
                >
                  {topToolbarContent}
                </motion.header>
              )}
            </AnimatePresence>
          )}

          {/* UNOBTRUSIVE CORNER EXIT READER BUTTON (visible when top bar is hidden) */}
          {distractionFree && !showToolbars && (
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close reader"
              title="Exit Reader (Esc)"
              className={cn(
                'absolute top-2.5 right-2.5 sm:top-3.5 sm:right-3.5 z-30 w-9 h-9 sm:w-10 sm:h-10 rounded-full border flex items-center justify-center transition-all shadow-sm backdrop-blur-md opacity-55 hover:opacity-100 hover:scale-105',
                eveningMode
                  ? 'bg-[#2B2024]/80 border-white/15 text-[#F8EFE8] hover:bg-rose-pink hover:border-rose-pink'
                  : 'bg-[#FFFDF8]/85 border-[#D8CCBA] text-[#5B4D45] hover:bg-rose-pink hover:text-white hover:border-rose-pink'
              )}
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          )}

          {/* CENTER BOOK STAGE — EXPANDS TO NEARLY 100% VIEWPORT IN DISTRACTION-FREE MODE */}
          <div
            onClick={handleStageClick}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className={cn(
              'relative flex-1 min-h-0 w-full flex items-center justify-center',
              distractionFree
                ? 'px-1.5 py-1.5 sm:px-3 sm:py-2.5 md:px-3 lg:px-4 lg:py-3'
                : 'px-2 py-2 sm:px-4 sm:py-3 md:px-6 md:py-4 lg:px-8 lg:py-4'
            )}
          >
            {/* Subtle Large Previous Edge Button (Desktop & Tablet) */}
            <button
              type="button"
              onClick={goPrev}
              disabled={viewIndex === 0}
              aria-label="Previous page"
              className={cn(
                'hidden md:flex shrink-0 items-center justify-center rounded-full border shadow-md transition-all z-20',
                'disabled:opacity-20 disabled:pointer-events-none',
                distractionFree
                  ? 'w-11 h-11 lg:w-12 lg:h-12 mr-1.5 lg:mr-3 opacity-60 hover:opacity-100 hover:scale-105'
                  : 'w-12 h-12 lg:w-14 lg:h-14 mr-2 lg:mr-4 hover:scale-105',
                eveningMode
                  ? 'bg-[#2B2024]/90 border-white/15 text-[#F8EFE8] hover:bg-rose-pink hover:border-rose-pink'
                  : 'bg-[#FFFDF8]/90 border-[#DFD4C2] text-[#5E7662] hover:bg-rose-pink hover:text-white hover:border-rose-pink'
              )}
            >
              <ChevronLeft className="w-6 h-6 lg:w-7 lg:h-7" />
            </button>

            {/* Responsive Book Canvas occupying maximum available viewport height & width */}
            <div
              className={cn(
                'relative flex-1 min-w-0 h-full flex items-center justify-center [perspective:2400px]',
                distractionFree ? 'max-w-[1840px]' : 'max-w-[1680px]'
              )}
            >
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={activeView.key}
                  custom={direction}
                  initial={{
                    opacity: 0,
                    rotateY: direction > 0 ? 10 : -10,
                    x: direction > 0 ? 32 : -32,
                    scale: 0.99,
                  }}
                  animate={{
                    opacity: 1,
                    rotateY: 0,
                    x: 0,
                    scale: 1,
                  }}
                  exit={{
                    opacity: 0,
                    rotateY: direction > 0 ? -10 : 10,
                    x: direction > 0 ? -32 : 32,
                    scale: 0.99,
                  }}
                  transition={{
                    duration: 0.36,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={cn(
                    'relative w-full h-full rounded-[1.25rem] sm:rounded-[1.75rem] lg:rounded-[2rem] overflow-hidden border shadow-[0_28px_70px_-18px_rgba(70,45,35,0.28)] flex flex-col',
                    bookSurfaceClass
                  )}
                >
                  {/* Realistic Book Spine Shadow in Two-Page Mode */}
                  {isTwoPage &&
                    !(activeView.kind === 'story-spread' && activeView.layout === 'picture') && (
                      <div className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-10 bg-gradient-to-r from-transparent via-black/10 to-transparent z-20" />
                    )}

                  {/* VIEW: COVER (Two-Page Desktop OR Single-Page Mobile) */}
                  {activeView.kind === 'cover' && (
                    <div
                      className={cn(
                        'w-full h-full min-h-0',
                        isTwoPage ? 'grid grid-cols-2' : 'flex flex-col'
                      )}
                    >
                      {/* Cover Art */}
                      <div
                        className={cn(
                          'relative flex items-center justify-center p-4 sm:p-6 md:p-8 min-h-0',
                          artPageBgClass,
                          isTwoPage
                            ? `order-2 border-l ${dividerColor}`
                            : 'flex-1 min-h-[44%]'
                        )}
                      >
                        <div className="relative w-full h-full min-h-0">
                          {coverUrl && (
                            <Image
                              src={coverUrl}
                              alt={book.title}
                              fill
                              unoptimized
                              className="object-contain drop-shadow-2xl"
                            />
                          )}
                        </div>
                      </div>

                      {/* Cover Intro & Synopsis */}
                      <div
                        className={cn(
                          'flex flex-col justify-between p-5 sm:p-8 lg:p-12 xl:p-14 min-h-0 overflow-y-auto select-text',
                          isTwoPage ? 'order-1' : 'shrink-0 max-h-[54%]'
                        )}
                      >
                        <div className="space-y-3 sm:space-y-5">
                          <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.28em] text-[#5E7662]">
                            <Sparkles className="w-4 h-4 text-rose-pink" /> PETALS Story Sanctuary
                          </div>
                          <h1 className="font-headline text-2xl sm:text-4xl lg:text-5xl xl:text-6xl leading-[1.12]">
                            {book.title}
                          </h1>
                          <p className="font-headline italic text-lg sm:text-2xl text-rose-pink">
                            {book.subtitle}
                          </p>
                          <p
                            className={cn(
                              'font-headline text-base sm:text-lg lg:text-xl leading-relaxed pt-1',
                              mutedTextClass
                            )}
                          >
                            {book.fullSynopsis}
                          </p>
                          <div className="hidden sm:flex flex-wrap gap-2 pt-1">
                            {book.themes.map((theme) => (
                              <span
                                key={theme}
                                className="px-3.5 py-1 rounded-full text-xs font-medium bg-[#6E8572]/12 text-[#4E6652] border border-[#6E8572]/20"
                              >
                                {theme}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div
                          className={cn(
                            'flex items-center justify-between gap-4 pt-4 mt-4 border-t',
                            dividerColor
                          )}
                        >
                          <span
                            className={cn(
                              'text-xs sm:text-sm font-bold uppercase tracking-widest',
                              mutedTextClass
                            )}
                          >
                            {book.storyPages.length} Illustrated Pages
                          </span>
                          <Button
                            type="button"
                            onClick={goNext}
                            className="bg-rose-pink text-white hover:bg-rose-pink/90 rounded-full px-6 sm:px-8 h-11 sm:h-12 text-xs sm:text-sm font-bold uppercase tracking-widest shadow-md"
                          >
                            Start Reading <ChevronRight className="ml-1.5 w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* VIEW: TWO-PAGE STORY SPREAD (Desktop / Wide Tablet) */}
                  {activeView.kind === 'story-spread' &&
                    (() => {
                      const page = activeView.page;
                      const { url: illUrl, hint: illHint } = resolvePageIllustration(page);

                      if (activeView.layout === 'picture') {
                        return (
                          <div
                            className={cn(
                              'w-full h-full min-h-0 flex flex-col p-3 sm:p-5 lg:p-6',
                              artPageBgClass
                            )}
                          >
                            <div className="relative flex-1 min-h-0 w-full">
                              {illUrl && (
                                <Image
                                  src={illUrl}
                                  alt={page.illustrationCaption || page.chapterTitle}
                                  fill
                                  unoptimized
                                  className="object-contain"
                                  data-ai-hint={illHint}
                                />
                              )}
                            </div>
                            {(page.illustrationCaption || page.chapterTitle) && (
                              <div className="shrink-0 pt-2.5 flex items-center justify-between gap-4 px-2">
                                <span className={cn('font-headline italic text-sm', mutedTextClass)}>
                                  {page.illustrationCaption || page.chapterTitle}
                                </span>
                                <span
                                  className={cn(
                                    'text-xs font-bold uppercase tracking-widest',
                                    mutedTextClass
                                  )}
                                >
                                  Page {page.pageNumber} of {book.storyPages.length}
                                </span>
                              </div>
                            )}
                          </div>
                        );
                      }

                      if (activeView.layout === 'reading') {
                        return (
                          <div className="w-full h-full min-h-0 grid grid-cols-2">
                            <div
                              className={cn(
                                'p-8 lg:p-12 xl:p-16 flex flex-col justify-between border-r min-h-0 overflow-y-auto select-text',
                                dividerColor
                              )}
                            >
                              <div className="space-y-4">
                                <span className="text-xs font-bold uppercase tracking-[0.28em] text-[#5E7662]">
                                  {book.title}
                                </span>
                                <h3 className="font-headline text-3xl lg:text-4xl xl:text-5xl leading-tight">
                                  {page.chapterTitle}
                                </h3>
                                <div className="h-1 w-20 bg-rose-pink/35 rounded-full" />
                              </div>
                              <div
                                className={cn(
                                  'text-xs font-bold uppercase tracking-widest',
                                  mutedTextClass
                                )}
                              >
                                PETALS Reading Sanctuary
                              </div>
                            </div>

                            <div className="p-8 lg:p-12 xl:p-16 flex flex-col justify-between min-h-0 overflow-y-auto select-text">
                              <p className="font-body text-xl lg:text-2xl xl:text-[1.65rem] leading-[1.85] tracking-[0.01em] first-letter:font-headline first-letter:text-5xl first-letter:font-bold first-letter:text-rose-pink first-letter:mr-2.5 first-letter:float-left first-letter:leading-none">
                                {page.text}
                              </p>
                              <div
                                className={cn(
                                  'flex items-center justify-between pt-6 mt-6 border-t text-xs font-bold uppercase tracking-widest',
                                  dividerColor,
                                  mutedTextClass
                                )}
                              >
                                <span>{book.subtitle}</span>
                                <span>
                                  Page {page.pageNumber} of {book.storyPages.length}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      }

                      // Illustrated Storybook: Large Uncropped Illustration Left + Comfortable Large Story Prose Right
                      return (
                        <div className="w-full h-full min-h-0 grid grid-cols-2">
                          <div
                            className={cn(
                              'p-4 lg:p-6 xl:p-8 flex flex-col justify-between min-h-0 border-r',
                              artPageBgClass,
                              dividerColor
                            )}
                          >
                            <div className="relative flex-1 min-h-0 w-full">
                              {illUrl && (
                                <Image
                                  src={illUrl}
                                  alt={page.illustrationCaption}
                                  fill
                                  unoptimized
                                  className="object-contain drop-shadow-md"
                                  data-ai-hint={illHint}
                                />
                              )}
                            </div>
                            {page.illustrationCaption && (
                              <p
                                className={cn(
                                  'shrink-0 text-center font-headline italic text-xs lg:text-sm pt-3 px-2',
                                  mutedTextClass
                                )}
                              >
                                {page.illustrationCaption}
                              </p>
                            )}
                          </div>

                          <div className="p-6 lg:p-10 xl:p-14 flex flex-col justify-between min-h-0 overflow-y-auto select-text">
                            <div className="space-y-5 lg:space-y-7 my-auto">
                              <div className="space-y-2.5">
                                <span className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#5E7662]">
                                  {book.title}
                                </span>
                                <h3 className="font-headline text-2xl lg:text-3xl xl:text-4xl leading-snug">
                                  {page.chapterTitle}
                                </h3>
                                <div className="h-0.5 w-16 bg-rose-pink/40 rounded-full" />
                              </div>

                              <p className="font-body text-lg lg:text-[1.35rem] xl:text-[1.6rem] leading-[1.8] tracking-[0.01em] first-letter:font-headline first-letter:text-5xl xl:first-letter:text-6xl first-letter:font-bold first-letter:text-rose-pink first-letter:mr-2.5 first-letter:float-left first-letter:leading-none">
                                {page.text}
                              </p>
                            </div>

                            <div
                              className={cn(
                                'shrink-0 flex items-center justify-between pt-4 mt-4 border-t text-xs font-bold uppercase tracking-widest',
                                dividerColor
                              )}
                            >
                              <div className="flex flex-col leading-tight text-rose-pink">
                                <span>PETALS</span>
                                <span className="text-[8px] tracking-[0.25em] opacity-75">
                                  CREATIVE STUDIO
                                </span>
                              </div>
                              <span className={mutedTextClass}>
                                Page {page.pageNumber} of {book.storyPages.length}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })()}

                  {/* VIEW: SINGLE-PAGE ILLUSTRATION (Mobile & Portrait Tablet) */}
                  {activeView.kind === 'story-art' &&
                    (() => {
                      const page = activeView.page;
                      const { url: illUrl, hint: illHint } = resolvePageIllustration(page);
                      return (
                        <div
                          className={cn(
                            'w-full h-full min-h-0 flex flex-col p-3 sm:p-6',
                            artPageBgClass
                          )}
                        >
                          <div className="shrink-0 flex items-center justify-between gap-2 pb-2 px-1 pr-10 sm:pr-12">
                            <span className="text-[11px] font-bold uppercase tracking-widest text-[#5E7662] truncate">
                              {page.chapterTitle}
                            </span>
                            <span
                              className={cn(
                                'text-[11px] font-bold uppercase tracking-widest shrink-0',
                                mutedTextClass
                              )}
                            >
                              {page.pageNumber} / {book.storyPages.length}
                            </span>
                          </div>

                          <div className="relative flex-1 min-h-0 w-full">
                            {illUrl && (
                              <Image
                                src={illUrl}
                                alt={page.illustrationCaption || page.chapterTitle}
                                fill
                                unoptimized
                                className="object-contain"
                                data-ai-hint={illHint}
                              />
                            )}
                          </div>

                          {page.illustrationCaption && (
                            <p
                              className={cn(
                                'shrink-0 text-center font-headline italic text-sm pt-2.5 px-2',
                                mutedTextClass
                              )}
                            >
                              {page.illustrationCaption}
                            </p>
                          )}
                        </div>
                      );
                    })()}

                  {/* VIEW: SINGLE-PAGE STORY TEXT (Mobile & Portrait Tablet) */}
                  {activeView.kind === 'story-text' &&
                    (() => {
                      const page = activeView.page;
                      return (
                        <div className="w-full h-full min-h-0 flex flex-col justify-between p-6 sm:p-10 overflow-y-auto select-text">
                          <div className="space-y-5 my-auto pr-4 sm:pr-0">
                            <div className="space-y-2">
                              <span className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#5E7662]">
                                {book.title}
                              </span>
                              <h3 className="font-headline text-2xl sm:text-3xl leading-snug">
                                {page.chapterTitle}
                              </h3>
                              <div className="h-0.5 w-16 bg-rose-pink/40 rounded-full" />
                            </div>

                            <p className="font-body text-lg sm:text-xl leading-[1.85] first-letter:font-headline first-letter:text-5xl first-letter:font-bold first-letter:text-rose-pink first-letter:mr-2.5 first-letter:float-left first-letter:leading-none">
                              {page.text}
                            </p>
                          </div>

                          <div
                            className={cn(
                              'shrink-0 flex items-center justify-between pt-4 mt-4 border-t text-xs font-bold uppercase tracking-widest',
                              dividerColor,
                              mutedTextClass
                            )}
                          >
                            <span className="text-rose-pink">PETALS</span>
                            <span>
                              Page {page.pageNumber} of {book.storyPages.length}
                            </span>
                          </div>
                        </div>
                      );
                    })()}

                  {/* VIEW: CLOSING SANCTUARY */}
                  {activeView.kind === 'closing' && (
                    <div
                      className={cn(
                        'w-full h-full min-h-0',
                        isTwoPage
                          ? 'grid grid-cols-2'
                          : 'flex flex-col justify-center overflow-y-auto'
                      )}
                    >
                      <div
                        className={cn(
                          'p-6 sm:p-10 lg:p-14 flex flex-col justify-center space-y-5 select-text',
                          artPageBgClass,
                          isTwoPage ? `border-r ${dividerColor}` : `border-b ${dividerColor}`
                        )}
                      >
                        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-[#5E7662]">
                          <Quote className="w-4 h-4 text-rose-pink" /> Words to Keep
                        </div>
                        <p className="font-headline italic text-xl sm:text-3xl lg:text-4xl leading-relaxed">
                          {book.excerpt}
                        </p>
                        <div className="h-px w-20 bg-rose-pink/35" />
                        <p className={cn('font-headline italic text-base sm:text-lg', mutedTextClass)}>
                          {book.isFree
                            ? 'Thank you for reading this free illustrated edition from PETALS Creative Studio.'
                            : 'You have reached the end of the free illustrated sample. Save this story or explore the full edition.'}
                        </p>
                      </div>

                      <div className="p-6 sm:p-10 lg:p-14 flex flex-col justify-center items-center text-center space-y-5">
                        <div className="w-16 h-16 rounded-full bg-rose-pink/12 text-rose-pink flex items-center justify-center">
                          <Sparkles className="w-8 h-8" />
                        </div>
                        <div className="space-y-2">
                          <h3 className="font-headline text-3xl sm:text-4xl">
                            {book.isFree ? 'Story Complete!' : 'Continue the Adventure'}
                          </h3>
                          <p
                            className={cn(
                              'font-headline italic text-base sm:text-lg max-w-md',
                              mutedTextClass
                            )}
                          >
                            Save this story to your shelf or share it with family and friends.
                          </p>
                        </div>

                        <div className="flex flex-wrap justify-center gap-3 w-full">
                          <SaveToLibraryButton
                            bookId={book.id}
                            bookTitle={book.title}
                            book={book}
                            variant="outline"
                          />
                          <BookShareButton
                            book={book}
                            imageUrl={coverUrl}
                            variant="default"
                          />
                        </div>

                        <div className="flex flex-wrap justify-center gap-4 pt-1">
                          <Button
                            asChild
                            variant="link"
                            className="text-rose-pink text-xs font-bold uppercase tracking-widest"
                          >
                            <Link href="/library" onClick={() => setOpen(false)}>
                              <Library className="w-4 h-4 mr-1.5" /> Back to My Library
                            </Link>
                          </Button>
                          {!book.isFree && hasVerifiedAmazonUrl(book.amazonUrl) && (
                            <Button
                              asChild
                              variant="link"
                              className="text-rose-pink text-xs font-bold uppercase tracking-widest"
                            >
                              <a
                                href={book.amazonUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <ShoppingBag className="w-4 h-4 mr-1.5" /> Order on Amazon
                              </a>
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Subtle Large Next Edge Button (Desktop & Tablet) */}
            <button
              type="button"
              onClick={goNext}
              disabled={viewIndex >= views.length - 1}
              aria-label="Next page"
              className={cn(
                'hidden md:flex shrink-0 items-center justify-center rounded-full border shadow-md transition-all z-20',
                'disabled:opacity-20 disabled:pointer-events-none',
                distractionFree
                  ? 'w-11 h-11 lg:w-12 lg:h-12 ml-1.5 lg:ml-3 opacity-60 hover:opacity-100 hover:scale-105'
                  : 'w-12 h-12 lg:w-14 lg:h-14 ml-2 lg:ml-4 hover:scale-105',
                eveningMode
                  ? 'bg-[#2B2024]/90 border-white/15 text-[#F8EFE8] hover:bg-rose-pink hover:border-rose-pink'
                  : 'bg-[#FFFDF8]/90 border-[#DFD4C2] text-[#5E7662] hover:bg-rose-pink hover:text-white hover:border-rose-pink'
              )}
            >
              <ChevronRight className="w-6 h-6 lg:w-7 lg:h-7" />
            </button>
          </div>

          {/* NORMAL MODE: DOCKED BOTTOM TOOLBAR */}
          {!distractionFree && (
            <footer
              className={cn(
                'shrink-0 h-16 sm:h-[68px] px-3 sm:px-6 md:px-10 flex items-center border-t backdrop-blur-md z-30',
                toolbarClass
              )}
            >
              {bottomToolbarContent}
            </footer>
          )}

          {/* DISTRACTION-FREE MODE: FLOATING AUTO-HIDE BOTTOM TOOLBAR */}
          {distractionFree && (
            <AnimatePresence>
              {showToolbars && (
                <motion.footer
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 18 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  onMouseEnter={() => {
                    isHoveringToolbarRef.current = true;
                    clearHideTimer();
                  }}
                  onMouseLeave={() => {
                    isHoveringToolbarRef.current = false;
                    scheduleHide();
                  }}
                  className={cn(
                    'absolute bottom-0 inset-x-0 h-16 sm:h-[68px] px-3 sm:px-6 md:px-10 flex items-center border-t backdrop-blur-xl shadow-lg z-40',
                    toolbarClass
                  )}
                >
                  {bottomToolbarContent}
                </motion.footer>
              )}
            </AnimatePresence>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
