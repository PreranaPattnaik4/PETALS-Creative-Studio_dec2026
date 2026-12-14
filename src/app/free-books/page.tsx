import type { Metadata } from 'next';
import { BooksCatalogClient } from '@/components/Petals/BooksCatalogClient';

export const metadata: Metadata = {
  title: 'Free & Published Books | PETALS Creative Studio',
  description:
    'Discover Stories That Bloom—read free PETALS digital flipbooks, explore picture books and illustrated storybooks, and save favorites to My Library.',
};

export default function FreeBooksPage() {
  return <BooksCatalogClient initialSection="free" />;
}
