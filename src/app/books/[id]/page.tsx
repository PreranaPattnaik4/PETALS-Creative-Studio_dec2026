import type { Metadata } from 'next';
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
      title: 'Storybook | PETALS Creative Studio',
      description: 'Discover original stories and illustrated flipbooks from PETALS Creative Studio.',
    };
  }

  const { imageUrl } = getBookImage(book.coverImageId || book.id, book.coverUrl);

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
  const book = getBookById(id) || null;

  return <BookDetailClient bookId={id} initialBook={book} />;
}
