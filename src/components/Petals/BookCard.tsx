"use client";

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  BookOpen,
  ExternalLink,
  Lock,
  ShoppingBag,
  Sparkles,
  Star,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SaveToLibraryButton } from '@/components/Petals/SaveToLibraryButton';
import { BookShareButton } from '@/components/Petals/BookShareButton';
import { useLibrary } from '@/hooks/use-library';
import {
  DEFAULT_AUTHOR,
  getBookImage,
  getBookTypeLabel,
  hasVerifiedAmazonUrl,
  type BookItem,
} from '@/lib/books-data';

interface BookCardProps {
  book: BookItem;
  index?: number;
  onOpenFlipbook: (book: BookItem) => void;
}

export function BookCard({ book, index = 0, onOpenFlipbook }: BookCardProps) {
  const { hasDigitalAccess } = useLibrary();
  const cover = getBookImage(book.coverImageId || book.id, book.coverUrl);
  const canReadFlipbook = hasDigitalAccess(book);
  const amazonAvailable = hasVerifiedAmazonUrl(book.amazonUrl);
  const authorName = book.author || DEFAULT_AUTHOR;
  const bookTypeLabel = getBookTypeLabel(book.bookType);

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: (index % 4) * 0.07 }}
      className="group bg-white/75 backdrop-blur-md rounded-[2.25rem] p-5 border border-rose-pink/15 shadow-lg hover:shadow-2xl transition-all duration-500 flex flex-col"
    >
      {/* Cover */}
      <Link
        href={`/books/${book.id}`}
        className="relative aspect-[3/4] rounded-2xl overflow-hidden shadow-md mb-5 block bg-rose-pink/5"
      >
        {cover.imageUrl ? (
          <Image
            src={cover.imageUrl}
            alt={book.title}
            fill
            unoptimized={Boolean(book.coverUrl)}
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            data-ai-hint={cover.imageHint}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-rose-pink/15 to-amber-100/40">
            <BookOpen className="w-10 h-10 text-rose-pink/60 mb-2" />
            <span className="font-headline text-lg text-foreground">{book.title}</span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />

        {/* Free / Premium Status */}
        <span
          className={`absolute top-3 left-3 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-sm backdrop-blur-md ${
            book.isFree
              ? 'bg-emerald-600/95 text-white'
              : 'bg-amber-500/95 text-white'
          }`}
        >
          {book.isFree ? 'Free' : 'Premium'}
        </span>

        {/* Featured Tag */}
        {book.featured && (
          <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/95 text-rose-pink text-[9px] font-bold uppercase tracking-widest shadow-sm flex items-center gap-1">
            <Sparkles className="w-2.5 h-2.5" /> Featured
          </span>
        )}

        {/* Bottom Cover Pill: Book Type */}
        <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md text-white text-[9px] font-bold uppercase tracking-wider">
          {bookTypeLabel}
        </span>
      </Link>

      {/* Metadata & Copy */}
      <div className="space-y-3 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wider">
          <span className="text-rose-pink truncate">{book.genre}</span>
          <span className="text-muted-foreground shrink-0">{book.ageGroup}</span>
        </div>

        <div className="space-y-1">
          <Link href={`/books/${book.id}`} className="block">
            <h3 className="font-headline text-xl leading-snug text-foreground group-hover:text-rose-pink transition-colors">
              {book.title}
            </h3>
          </Link>
          <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="font-headline italic truncate">by {authorName}</span>
            <span className="inline-flex items-center gap-1 text-fairy-gold font-bold shrink-0">
              <Star className="w-3 h-3 fill-current" />
              <span className="text-foreground/75">{book.rating}</span>
            </span>
          </div>
        </div>

        <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed flex-1">
          {book.description}
        </p>

        {/* Required Primary Actions + Digital Access */}
        <div className="space-y-2.5 pt-3 border-t border-rose-pink/10">
          <SaveToLibraryButton
            bookId={book.id}
            bookTitle={book.title}
            book={book}
            mode="add-or-view"
            variant="default"
            className="w-full h-10 rounded-xl bg-rose-pink text-white hover:bg-rose-pink/90 text-[11px]"
          />

          {amazonAvailable ? (
            <Button
              asChild
              variant="outline"
              className="w-full h-10 rounded-xl border-amber-500/50 bg-amber-50/60 text-amber-900 hover:bg-amber-100 text-[11px] font-bold uppercase tracking-widest"
            >
              <a href={book.amazonUrl} target="_blank" rel="noopener noreferrer">
                <ShoppingBag className="mr-1.5 w-3.5 h-3.5 text-amber-700" />
                Order Hard Copy on Amazon
                <ExternalLink className="ml-1.5 w-3 h-3 opacity-70" />
              </a>
            </Button>
          ) : (
            <Button
              type="button"
              disabled
              variant="outline"
              className="w-full h-10 rounded-xl border-muted text-muted-foreground/70 bg-muted/20 text-[10px] font-bold uppercase tracking-widest cursor-not-allowed"
            >
              <ShoppingBag className="mr-1.5 w-3.5 h-3.5" />
              Hard Copy Coming Soon
            </Button>
          )}

          <div className="flex items-center gap-2 pt-0.5">
            {canReadFlipbook ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onOpenFlipbook(book)}
                className="flex-1 h-9 rounded-xl text-rose-pink hover:bg-rose-pink/10 text-[11px] font-bold uppercase tracking-widest"
              >
                <BookOpen className="mr-1.5 w-3.5 h-3.5" /> Read Flipbook
              </Button>
            ) : (
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="flex-1 h-9 rounded-xl text-muted-foreground hover:text-rose-pink hover:bg-rose-pink/5 text-[11px] font-bold uppercase tracking-widest"
              >
                <Link href={`/books/${book.id}`}>
                  {!book.isFree ? (
                    <>
                      <Lock className="mr-1.5 w-3.5 h-3.5 text-amber-600" /> Premium Details
                    </>
                  ) : (
                    <>
                      <BookOpen className="mr-1.5 w-3.5 h-3.5" /> Book Details
                    </>
                  )}
                </Link>
              </Button>
            )}

            <BookShareButton
              book={book}
              imageUrl={cover.imageUrl}
              variant="icon"
              className="h-9 w-9 shrink-0"
            />
          </div>
        </div>
      </div>
    </motion.article>
  );
}
