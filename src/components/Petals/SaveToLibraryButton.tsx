"use client";

import { Bookmark, BookmarkCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLibrary } from '@/hooks/use-library';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface SaveToLibraryButtonProps {
  bookId: string;
  bookTitle: string;
  variant?: 'default' | 'outline' | 'icon';
  className?: string;
}

export function SaveToLibraryButton({
  bookId,
  bookTitle,
  variant = 'outline',
  className,
}: SaveToLibraryButtonProps) {
  const { hydrated, isSaved, toggleSave } = useLibrary();
  const { toast } = useToast();

  const saved = hydrated && isSaved(bookId);

  const handleClick = () => {
    const nowSaved = toggleSave(bookId);
    toast({
      title: nowSaved ? 'Saved to My Library' : 'Removed from My Library',
      description: nowSaved
        ? `"${bookTitle}" is now waiting on your personal shelf.`
        : `"${bookTitle}" has been removed from your shelf.`,
    });
  };

  if (variant === 'icon') {
    return (
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={handleClick}
        aria-label={saved ? `Remove ${bookTitle} from My Library` : `Save ${bookTitle} to My Library`}
        title={saved ? 'Saved in My Library' : 'Save to My Library'}
        className={cn(
          'rounded-xl transition-all',
          saved
            ? 'bg-rose-pink text-white border-rose-pink hover:bg-rose-pink/90'
            : 'border-rose-pink/30 text-rose-pink hover:bg-rose-pink hover:text-white',
          className
        )}
      >
        {saved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
      </Button>
    );
  }

  return (
    <Button
      type="button"
      variant={saved ? 'default' : variant}
      onClick={handleClick}
      className={cn(
        'rounded-full px-8 h-12 text-xs font-bold uppercase tracking-widest transition-all',
        saved
          ? 'bg-rose-pink text-white hover:bg-rose-pink/90 shadow-lg shadow-rose-pink/20'
          : 'border-rose-pink/40 text-rose-pink hover:bg-rose-pink hover:text-white',
        className
      )}
    >
      {saved ? (
        <>
          <BookmarkCheck className="mr-2 w-4 h-4" /> In My Library
        </>
      ) : (
        <>
          <Bookmark className="mr-2 w-4 h-4" /> Save to Library
        </>
      )}
    </Button>
  );
}
