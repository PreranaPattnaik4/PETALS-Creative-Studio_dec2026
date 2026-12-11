import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BOOKS, getBookById, getBookImage } from '@/lib/books-data';
import { BookDetailClient } from '@/components/Petals/BookDetailClient';

interface BookPageProps {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  return BOOKS.map((book) => ({ id: book.id }));
}

export async function generateMetadata({ params }: BookPageProps): Promise<Metadata> {
  const { id } = await params;
  const book = getBookById(id);

  if (!book) {
    return {
      title: 'Book Not Found | PETALS Creative Studio',
    };
  }

  const { imageUrl } = getBookImage(book.id);

  return {
    title: `${book.title} | PETALS Creative Studio`,
    description: book.description,
    openGraph: {
      title: `${book.title} — ${book.subtitle}`,
      description: book.description,
      images: imageUrl ? [{ url: imageUrl, alt: book.title }] : [],
    },
  };
}

export default async function BookDetailPage({ params }: BookPageProps) {
  const { id } = await params;
  const book = getBookById(id);

  if (!book) {
    notFound();
  }

  const { imageUrl, imageHint } = getBookImage(book.id);

  return <BookDetailClient book={book} imageUrl={imageUrl} imageHint={imageHint} />;
}
