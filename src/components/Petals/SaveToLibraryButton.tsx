"use client";

import Link from 'next/link';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLibrary } from '@/hooks/use-library';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import type { BookItem } from '@/lib/books-data';

interface SaveToLibraryButtonProps {
  bookId: string;
  bookTitle: string;
  book?: BookItem;
  variant?: 'default' | 'outline' | 'icon';
  mode?: 'toggle' | 'add' | 'add-or-view';
  className?: string;
}

export function SaveToLibraryButton({
  bookId,
  bookTitle,
  variant = 'outline',
  mode = 'toggle',
  className,
}: SaveToLibraryButtonProps) {
  const { hydrated, isSaved, addBook, toggleSave } = useLibrary();
  const { toast } = useToast();

  const saved = hydrated && isSaved(bookId);
  const isAddMode = mode === 'add' || mode === 'add-or-view';

  const handleClick = () => {
    if (isAddMode) {
      const added = addBook(bookId);
      if (added) {
        toast({
          title: 'Added to My Library',
          description: `"${bookTitle}" is now in your Complimentary Reader Collection on My Library.`,
        });
      }
      return;
    }

    const nowSaved = toggleSave(bookId);
    toast({
      title: nowSaved ? 'Added to My Library' : 'Removed from My Library',
      description: nowSaved
        ? `"${bookTitle}" is now waiting in your Complimentary Reader Collection.`
        : `"${bookTitle}" has been removed from your library.`,
    });
  };

  if (variant === 'icon') {
    return (
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={handleClick}
        aria-label={
          saved
            ? `Remove ${bookTitle} from My Library`
            : `Add ${bookTitle} to My Library`
        }
        title={saved ? 'In My Library (click to remove)' : 'Add to My Library'}
        className={cn(
          'rounded-xl transition-all',
          saved
            ? 'bg-rose-pink text-white border-rose-pink hover:bg-rose-pink/90'
            : 'border-rose-pink/30 text-rose-pink hover:bg-rose-pink hover:text-white',
          className
        )}
      >
        {saved ? (
          <BookmarkCheck className="w-4 h-4" />
        ) : (
          <Bookmark className="w-4 h-4" />
        )}
      </Button>
    );
  }

  if (isAddMode && saved) {
    return (
      <Button
        asChild
        variant="default"
        className={cn(
          'rounded-xl px-4 h-11 text-xs sm:text-sm font-bold uppercase tracking-wider bg-emerald-600 text-white hover:bg-emerald-700 shadow-md transition-all whitespace-nowrap',
          className
        )}
      >
        <Link href="/library">
          <BookmarkCheck className="mr-1.5 w-4 h-4 shrink-0" /> In My Library
        </Link>
      </Button>
    );
  }

  return (
    <Button
      type="button"
      variant={saved ? 'default' : variant}
      onClick={handleClick}
      className={cn(
        'rounded-full px-6 sm:px-8 h-12 sm:h-13 text-xs sm:text-sm font-bold uppercase tracking-widest transition-all whitespace-nowrap',
        saved
          ? 'bg-rose-pink text-white hover:bg-rose-pink/90 shadow-lg shadow-rose-pink/20'
          : variant === 'default'
            ? 'bg-rose-pink text-white hover:bg-rose-pink/90 shadow-md'
            : 'border-rose-pink/40 text-rose-pink hover:bg-rose-pink hover:text-white',
        className
      )}
    >
      {saved ? (
        <>
          <BookmarkCheck className="mr-2 w-4 h-4 shrink-0" /> In My Library
        </>
      ) : (
        <>
          <Bookmark className="mr-2 w-4 h-4 shrink-0" /> Add to My Library
        </>
      )}
    </Button>
  );
}
