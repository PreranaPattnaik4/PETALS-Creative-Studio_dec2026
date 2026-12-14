import type {Metadata} from 'next';
import './globals.css';
import { ScrollToTop } from '@/components/Petals/ScrollToTop';
import { Toaster } from '@/components/ui/toaster';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { AuthProvider } from '@/components/AuthProvider';
import { LibraryProvider } from '@/components/LibraryProvider';

export const metadata: Metadata = {
  title: 'PETALS Creative Studio | Premium Fantasy Storytelling, Illustration & Animation Studio',
  description: 'PETALS Creative Studio creates magical stories, fantasy illustrations, animations, children\'s storybooks, collectible artwork, and immersive fantasy universes where imagination blooms into wonder.',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
      { url: '/favicon.png', sizes: '48x48', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: '/favicon.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&family=Pinyon+Script&display=swap" rel="stylesheet" crossOrigin="anonymous" />
      </head>
      <body className="font-body antialiased overflow-x-hidden" suppressHydrationWarning>
        <ErrorBoundary>
          <AuthProvider>
            <LibraryProvider>
              {children}
              <ScrollToTop />
              <Toaster />
            </LibraryProvider>
          </AuthProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
