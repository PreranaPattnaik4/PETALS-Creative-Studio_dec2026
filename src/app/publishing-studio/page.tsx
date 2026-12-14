"use client";

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  Crown,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  Gift,
  Lock,
  LogIn,
  LogOut,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Navbar } from '@/components/Petals/Navbar';
import { Footer } from '@/components/Petals/Footer';
import { FloatingPetals } from '@/components/Petals/FloatingPetals';
import { FlipbookReader } from '@/components/Petals/FlipbookReader';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useAuth, FOUNDER_EMAIL } from '@/components/AuthProvider';
import { useToast } from '@/hooks/use-toast';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import {
  DEFAULT_AUTHOR,
  DEFAULT_WHATSAPP_URL,
  getBookImage,
  getBookTypeLabel,
  hasVerifiedAmazonUrl,
  type BookItem,
  type BookLayoutType,
  type BookVisibility,
  type StoryPage,
} from '@/lib/books-data';
import {
  CATALOG_SYNC_EVENT,
  deleteCatalogBook,
  generateBookSlugId,
  getCatalogStorageKey,
  getNormalizedStarterBooks,
  readCatalogBooks,
  saveCatalogBook,
} from '@/lib/books-storage';

interface BookDraftForm {
  id: string;
  isNew: boolean;
  title: string;
  subtitle: string;
  author: string;
  genre: string;
  ageGroup: string;
  pages: string;
  rating: string;
  bookType: BookLayoutType;
  visibility: BookVisibility;
  isFree: boolean;
  hasFlipbook: boolean;
  featured: boolean;
  coverUrl: string;
  coverImageId: string;
  amazonUrl: string;
  whatsappUrl: string;
  description: string;
  fullSynopsis: string;
  excerpt: string;
  themesCsv: string;
  hashtagsCsv: string;
  storyPages: StoryPage[];
}

function createEmptyForm(): BookDraftForm {
  return {
    id: '',
    isNew: true,
    title: '',
    subtitle: '',
    author: DEFAULT_AUTHOR,
    genre: 'Fantasy',
    ageGroup: 'Ages 6–10',
    pages: '32 Pages',
    rating: '5.0',
    bookType: 'illustrated',
    visibility: 'draft',
    isFree: true,
    hasFlipbook: true,
    featured: false,
    coverUrl: '',
    coverImageId: 'hero-main',
    amazonUrl: '',
    whatsappUrl: DEFAULT_WHATSAPP_URL,
    description: '',
    fullSynopsis: '',
    excerpt: '',
    themesCsv: 'Kindness, Wonder, Imagination',
    hashtagsCsv: 'PETALSStudio, Storytime',
    storyPages: [
      {
        pageNumber: 1,
        chapterTitle: 'Chapter I — Opening Wonder',
        illustrationId: 'hero-main',
        illustrationCaption: 'Opening scene in the PETALS realm',
        text: '',
      },
    ],
  };
}

function bookToForm(book: BookItem): BookDraftForm {
  return {
    id: book.id,
    isNew: false,
    title: book.title,
    subtitle: book.subtitle,
    author: book.author || DEFAULT_AUTHOR,
    genre: book.genre,
    ageGroup: book.ageGroup,
    pages: book.pages,
    rating: book.rating,
    bookType: book.bookType || 'illustrated',
    visibility: book.visibility || 'published',
    isFree: book.isFree,
    hasFlipbook: book.hasFlipbook,
    featured: Boolean(book.featured),
    coverUrl: book.coverUrl || '',
    coverImageId: book.coverImageId || book.id,
    amazonUrl: book.amazonUrl || '',
    whatsappUrl: book.whatsappUrl || DEFAULT_WHATSAPP_URL,
    description: book.description,
    fullSynopsis: book.fullSynopsis,
    excerpt: book.excerpt,
    themesCsv: book.themes.join(', '),
    hashtagsCsv: book.hashtags.join(', '),
    storyPages:
      book.storyPages.length > 0
        ? book.storyPages.map((p, idx) => ({ ...p, pageNumber: idx + 1 }))
        : createEmptyForm().storyPages,
  };
}

export default function PublishingStudioPage() {
  const { user, authReady, isFounder, openAuthDialog, logOut } = useAuth();
  const { toast } = useToast();

  const [studioBooks, setStudioBooks] = useState<BookItem[]>(() =>
    getNormalizedStarterBooks()
  );
  const [loadingBooks, setLoadingBooks] = useState(true);

  const [statusTab, setStatusTab] = useState<
    'all' | 'published' | 'draft' | 'unpublished'
  >('all');
  const [searchTerm, setSearchTerm] = useState('');

  const [editorOpen, setEditorOpen] = useState(false);
  const [form, setForm] = useState<BookDraftForm>(createEmptyForm);
  const [savingBook, setSavingBook] = useState(false);
  const [deletingBookId, setDeletingBookId] = useState<string | null>(null);
  const [previewBook, setPreviewBook] = useState<BookItem | null>(null);

  useEffect(() => {
    setStudioBooks(readCatalogBooks());
    setLoadingBooks(false);

    const handleSync = (event: Event) => {
      const custom = event as CustomEvent<BookItem[]>;
      if (Array.isArray(custom.detail)) {
        setStudioBooks(custom.detail);
      } else {
        setStudioBooks(readCatalogBooks());
      }
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === getCatalogStorageKey()) {
        setStudioBooks(readCatalogBooks());
      }
    };

    window.addEventListener(CATALOG_SYNC_EVENT, handleSync);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(CATALOG_SYNC_EVENT, handleSync);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const filteredBooks = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return studioBooks.filter((b) => {
      const vis = b.visibility || 'published';
      if (statusTab !== 'all' && vis !== statusTab) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.genre.toLowerCase().includes(q) ||
        (b.author || '').toLowerCase().includes(q)
      );
    });
  }, [searchTerm, statusTab, studioBooks]);

  const stats = useMemo(
    () => ({
      total: studioBooks.length,
      published: studioBooks.filter(
        (b) => (b.visibility || 'published') === 'published'
      ).length,
      draft: studioBooks.filter((b) => b.visibility === 'draft').length,
      unpublished: studioBooks.filter((b) => b.visibility === 'unpublished').length,
      free: studioBooks.filter((b) => b.isFree).length,
      premium: studioBooks.filter((b) => !b.isFree).length,
    }),
    [studioBooks]
  );

  const openCreateModal = () => {
    setForm(createEmptyForm());
    setEditorOpen(true);
  };

  const openEditModal = (book: BookItem) => {
    setForm(bookToForm(book));
    setEditorOpen(true);
  };

  const handleQuickPatch = (
    book: BookItem,
    patch: Partial<BookItem>,
    message: string
  ) => {
    if (!isFounder) return;
    const next = saveCatalogBook({ ...book, ...patch }, 'update');
    setStudioBooks(next);
    toast({
      title: 'Publication Updated',
      description: message,
    });
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFounder) return;
    if (!form.title.trim()) {
      toast({
        title: 'Title Required',
        description: 'Please enter a book title before saving.',
        variant: 'destructive',
      });
      return;
    }

    setSavingBook(true);
    try {
      const id = form.isNew ? generateBookSlugId(form.title) : form.id;
      const themes = form.themesCsv
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const hashtags = form.hashtagsCsv
        .split(',')
        .map((s) => s.trim().replace(/^#/, ''))
        .filter(Boolean);

      const normalizedPages: StoryPage[] = form.storyPages.map((p, idx) => ({
        ...p,
        pageNumber: idx + 1,
        chapterTitle: p.chapterTitle.trim() || `Page ${idx + 1}`,
        illustrationCaption: p.illustrationCaption.trim(),
        text: p.text,
      }));

      const next = saveCatalogBook(
        {
          id,
          title: form.title.trim(),
          subtitle: form.subtitle.trim(),
          author: form.author.trim() || DEFAULT_AUTHOR,
          genre: form.genre.trim() || 'Fantasy',
          ageGroup: form.ageGroup.trim() || 'All Ages',
          pages: form.pages.trim() || `${normalizedPages.length} Pages`,
          rating: form.rating.trim() || '5.0',
          bookType: form.bookType,
          visibility: form.visibility,
          isFree: form.isFree,
          hasFlipbook: form.hasFlipbook,
          featured: form.featured,
          coverUrl: form.coverUrl.trim(),
          coverImageId: form.coverImageId.trim() || id,
          amazonUrl: form.amazonUrl.trim(),
          whatsappUrl: form.whatsappUrl.trim() || DEFAULT_WHATSAPP_URL,
          description:
            form.description.trim() || form.fullSynopsis.trim().slice(0, 200),
          fullSynopsis: form.fullSynopsis.trim() || form.description.trim(),
          excerpt: form.excerpt.trim(),
          themes,
          categories: [form.genre.trim() || 'Fantasy', getBookTypeLabel(form.bookType)],
          hashtags,
          storyPages: normalizedPages,
        },
        form.isNew ? 'create' : 'update'
      );

      setStudioBooks(next);
      setEditorOpen(false);
      toast({
        title: form.isNew ? 'Book Created' : 'Book Saved',
        description:
          form.visibility === 'published'
            ? `"${form.title}" is live on the public Books page.`
            : `"${form.title}" saved as ${form.visibility}.`,
      });
    } finally {
      setSavingBook(false);
    }
  };

  const handleConfirmDelete = () => {
    if (!isFounder || !deletingBookId) return;
    const next = deleteCatalogBook(deletingBookId);
    setStudioBooks(next);
    setDeletingBookId(null);
    toast({
      title: 'Book Deleted',
      description: 'The book has been removed from Publishing Studio and public listings.',
    });
  };

  const addStoryPage = () => {
    setForm((prev) => ({
      ...prev,
      storyPages: [
        ...prev.storyPages,
        {
          pageNumber: prev.storyPages.length + 1,
          chapterTitle: `Chapter ${prev.storyPages.length + 1}`,
          illustrationId: 'hero-main',
          illustrationCaption: '',
          text: '',
        },
      ],
    }));
  };

  const updateStoryPage = (index: number, patch: Partial<StoryPage>) => {
    setForm((prev) => ({
      ...prev,
      storyPages: prev.storyPages.map((p, idx) =>
        idx === index ? { ...p, ...patch } : p
      ),
    }));
  };

  const removeStoryPage = (index: number) => {
    setForm((prev) => ({
      ...prev,
      storyPages: prev.storyPages
        .filter((_, idx) => idx !== index)
        .map((p, idx) => ({ ...p, pageNumber: idx + 1 })),
    }));
  };

  const moveStoryPage = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= form.storyPages.length) return;
    setForm((prev) => {
      const next = [...prev.storyPages];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return {
        ...prev,
        storyPages: next.map((p, idx) => ({ ...p, pageNumber: idx + 1 })),
      };
    });
  };

  return (
    <div className="min-h-screen bg-pearl-white">
      <FloatingPetals />
      <Navbar />

      <main className="relative pt-36 pb-28">
        <div className="container mx-auto px-6 md:px-12 max-w-7xl space-y-10">
          {!authReady ? (
            <div className="py-24 text-center font-headline italic text-2xl text-rose-pink">
              Verifying Founder Publishing Studio access...
            </div>
          ) : !user ? (
            <section className="glass-morphism rounded-[3rem] p-10 md:p-16 text-center space-y-6 max-w-2xl mx-auto border border-rose-pink/20 shadow-2xl">
              <div className="w-16 h-16 rounded-full bg-rose-pink/10 text-rose-pink flex items-center justify-center mx-auto">
                <Lock className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-rose-pink">
                  Private Studio Access
                </p>
                <h1 className="font-headline text-4xl text-foreground">
                  Founder Publishing Studio
                </h1>
                <p className="font-headline italic text-muted-foreground">
                  Sign in with the founder email ({FOUNDER_EMAIL}) to create, edit, publish, and manage books and Amazon product links.
                </p>
              </div>
              <Button
                type="button"
                onClick={() =>
                  openAuthDialog({
                    defaultMode: 'signin',
                    reason: `Sign in or register with the founder email (${FOUNDER_EMAIL}) to open Publishing Studio.`,
                  })
                }
                className="bg-rose-pink text-white hover:bg-rose-pink/90 rounded-full px-8 h-12 text-xs font-bold uppercase tracking-widest"
              >
                <LogIn className="mr-2 w-4 h-4" /> Sign In as Founder
              </Button>
            </section>
          ) : !isFounder ? (
            <section className="glass-morphism rounded-[3rem] p-10 md:p-16 text-center space-y-6 max-w-2xl mx-auto border border-amber-300/60 shadow-xl">
              <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <h1 className="font-headline text-3xl md:text-4xl text-foreground">
                Restricted Founder Workspace
              </h1>
              <p className="font-headline italic text-muted-foreground">
                You are currently signed in as <strong>{user.email}</strong>. Publishing Studio is reserved exclusively for the PETALS Creative Studio founder.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <Button asChild className="bg-rose-pink text-white rounded-full px-7 h-11 text-xs font-bold uppercase tracking-widest">
                  <Link href="/library">Open Customer My Library</Link>
                </Button>
                <Button asChild variant="outline" className="rounded-full px-7 h-11 text-xs font-bold uppercase tracking-widest">
                  <Link href="/books">Browse Public Books</Link>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => logOut()}
                  className="rounded-full px-6 h-11 text-xs font-bold uppercase tracking-widest"
                >
                  <LogOut className="mr-2 w-4 h-4" /> Switch Account
                </Button>
              </div>
            </section>
          ) : (
            <>
              {/* Studio Header */}
              <section className="glass-morphism rounded-[2.5rem] p-8 md:p-10 border border-rose-pink/20 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-rose-pink/10 text-rose-pink text-[10px] font-bold uppercase tracking-[0.28em]">
                    <ShieldCheck className="w-3.5 h-3.5" /> Private Founder Publishing Studio
                  </div>
                  <h1 className="font-headline text-3xl md:text-5xl text-foreground">
                    PETALS <span className="italic text-rose-pink">Publishing Studio</span>
                  </h1>
                  <p className="font-headline italic text-muted-foreground">
                    Manage published books, drafts, Free vs Premium access, flipbook spreads, and verified Amazon Hard Copy links.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    type="button"
                    onClick={openCreateModal}
                    className="bg-rose-pink text-white hover:bg-rose-pink/90 rounded-full px-7 h-11 text-xs font-bold uppercase tracking-widest shadow-lg shadow-rose-pink/25"
                  >
                    <Plus className="mr-2 w-4 h-4" /> New Book
                  </Button>
                  <Button asChild variant="outline" className="rounded-full px-6 h-11 text-xs font-bold uppercase tracking-widest border-rose-pink/30 text-rose-pink">
                    <Link href="/books">View Public Books</Link>
                  </Button>
                </div>
              </section>

              {/* Studio Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {[
                  { label: 'Total Books', value: stats.total },
                  { label: 'Published', value: stats.published },
                  { label: 'Drafts', value: stats.draft },
                  { label: 'Unpublished', value: stats.unpublished },
                  { label: 'Free Books', value: stats.free },
                  { label: 'Premium Books', value: stats.premium },
                ].map((s) => (
                  <div
                    key={s.label}
                    className="rounded-2xl bg-white/80 border border-rose-pink/15 p-4 shadow-sm"
                  >
                    <p className="font-headline text-2xl font-bold text-foreground">
                      {s.value}
                    </p>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      {s.label}
                    </p>
                  </div>
                ))}
              </div>

              {/* Controls Bar */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-3xl bg-white/80 border border-rose-pink/15">
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'all', label: `All (${stats.total})` },
                      { id: 'published', label: `Published (${stats.published})` },
                      { id: 'draft', label: `Drafts (${stats.draft})` },
                      { id: 'unpublished', label: `Unpublished (${stats.unpublished})` },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setStatusTab(tab.id)}
                      className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${
                        statusTab === tab.id
                          ? 'bg-rose-pink text-white shadow-sm'
                          : 'bg-rose-pink/10 text-rose-pink hover:bg-rose-pink/20'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="relative w-full md:w-72">
                  <Search className="w-4 h-4 text-rose-pink/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Filter studio catalog..."
                    className="w-full h-10 pl-10 pr-4 rounded-full bg-white border border-rose-pink/20 text-sm focus:border-rose-pink focus:outline-none"
                  />
                </div>
              </div>

              {/* Studio Catalog List */}
              {loadingBooks ? (
                <div className="py-16 text-center font-headline italic text-xl text-rose-pink">
                  Loading studio catalog...
                </div>
              ) : filteredBooks.length === 0 ? (
                <div className="glass-morphism rounded-[2.5rem] p-12 text-center space-y-4">
                  <FileText className="w-10 h-10 text-rose-pink mx-auto" />
                  <p className="font-headline text-2xl text-foreground">
                    No books in this view
                  </p>
                  <Button
                    type="button"
                    onClick={openCreateModal}
                    className="bg-rose-pink text-white rounded-full px-7 h-10 text-xs font-bold uppercase tracking-widest"
                  >
                    Create New Book
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredBooks.map((book) => {
                    const cover = getBookImage(
                      book.coverImageId || book.id,
                      book.coverUrl
                    );
                    const visibility = book.visibility || 'published';
                    const amazonOk = hasVerifiedAmazonUrl(book.amazonUrl);

                    return (
                      <div
                        key={book.id}
                        className="rounded-3xl bg-white/85 backdrop-blur-md border border-rose-pink/15 p-5 shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                      >
                        <div className="flex items-start sm:items-center gap-4 min-w-0">
                          <div className="relative w-16 h-24 rounded-xl overflow-hidden shrink-0 border border-rose-pink/15 bg-rose-pink/5">
                            {cover.imageUrl && (
                              <Image
                                src={cover.imageUrl}
                                alt={book.title}
                                fill
                                unoptimized={Boolean(book.coverUrl)}
                                className="object-cover"
                              />
                            )}
                          </div>
                          <div className="space-y-1.5 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                  visibility === 'published'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : visibility === 'draft'
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-slate-200 text-slate-700'
                                }`}
                              >
                                {visibility}
                              </span>
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                  book.isFree
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : 'bg-amber-50 text-amber-800 border border-amber-200'
                                }`}
                              >
                                {book.isFree ? 'Free' : 'Premium'}
                              </span>
                              <span className="px-2.5 py-0.5 rounded-full bg-rose-pink/10 text-rose-pink text-[10px] font-bold uppercase tracking-wider">
                                {getBookTypeLabel(book.bookType)}
                              </span>
                              {book.featured && (
                                <span className="px-2.5 py-0.5 rounded-full bg-rose-pink text-white text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                                  <Sparkles className="w-2.5 h-2.5" /> Featured
                                </span>
                              )}
                            </div>

                            <h3 className="font-headline text-xl text-foreground truncate">
                              {book.title}
                            </h3>
                            <p className="text-xs text-muted-foreground">
                              by {book.author || DEFAULT_AUTHOR} • {book.genre} •{' '}
                              {book.ageGroup} • {book.storyPages.length} Spreads
                            </p>
                            <p className="text-[11px] flex items-center gap-1.5">
                              <ShoppingBag className="w-3.5 h-3.5 text-amber-700" />
                              {amazonOk ? (
                                <span className="text-emerald-700 font-medium truncate max-w-md">
                                  Amazon URL: {book.amazonUrl}
                                </span>
                              ) : (
                                <span className="text-muted-foreground italic">
                                  No verified Amazon hard-copy URL set (button disabled publicly)
                                </span>
                              )}
                            </p>
                          </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              handleQuickPatch(
                                book,
                                {
                                  visibility:
                                    visibility === 'published'
                                      ? 'unpublished'
                                      : 'published',
                                },
                                visibility === 'published'
                                  ? `"${book.title}" unpublished from public catalog.`
                                  : `"${book.title}" is now live on the public Books page.`
                              )
                            }
                            className="rounded-xl h-9 text-[11px] font-bold uppercase tracking-wider"
                          >
                            {visibility === 'published' ? (
                              <>
                                <EyeOff className="mr-1.5 w-3.5 h-3.5" /> Unpublish
                              </>
                            ) : (
                              <>
                                <Eye className="mr-1.5 w-3.5 h-3.5 text-emerald-700" /> Publish
                              </>
                            )}
                          </Button>

                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              handleQuickPatch(
                                book,
                                { isFree: !book.isFree },
                                `"${book.title}" marked as ${!book.isFree ? 'Free' : 'Premium'}.`
                              )
                            }
                            className="rounded-xl h-9 text-[11px] font-bold uppercase tracking-wider"
                          >
                            {book.isFree ? (
                              <>
                                <Crown className="mr-1.5 w-3.5 h-3.5 text-amber-600" /> Make Premium
                              </>
                            ) : (
                              <>
                                <Gift className="mr-1.5 w-3.5 h-3.5 text-emerald-600" /> Make Free
                              </>
                            )}
                          </Button>

                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              handleQuickPatch(
                                book,
                                { featured: !book.featured },
                                `"${book.title}" ${!book.featured ? 'added to' : 'removed from'} Featured Books.`
                              )
                            }
                            className="rounded-xl h-9 text-[11px] font-bold uppercase tracking-wider"
                          >
                            <CheckCircle2
                              className={`mr-1.5 w-3.5 h-3.5 ${
                                book.featured ? 'text-rose-pink' : 'text-muted-foreground'
                              }`}
                            />
                            Featured
                          </Button>

                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setPreviewBook(book)}
                            className="rounded-xl h-9 text-[11px] font-bold uppercase tracking-wider"
                          >
                            <BookOpen className="mr-1.5 w-3.5 h-3.5" /> Preview
                          </Button>

                          <Button
                            type="button"
                            size="sm"
                            onClick={() => openEditModal(book)}
                            className="bg-rose-pink text-white hover:bg-rose-pink/90 rounded-xl h-9 text-[11px] font-bold uppercase tracking-wider"
                          >
                            <Edit3 className="mr-1.5 w-3.5 h-3.5" /> Edit
                          </Button>

                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            onClick={() => setDeletingBookId(book.id)}
                            aria-label={`Delete ${book.title}`}
                            className="h-9 w-9 rounded-xl text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {/* Book Create/Edit Dialog */}
      <Dialog open={editorOpen} onOpenChange={setEditorOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-white rounded-[2rem] p-6 md:p-8">
          <DialogHeader>
            <DialogTitle className="font-headline text-3xl text-foreground">
              {form.isNew ? 'Create New Publication' : `Edit "${form.title}"`}
            </DialogTitle>
            <DialogDescription>
              Published books immediately appear on the public Books page. Drafts and unpublished titles stay private inside Publishing Studio.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveForm} className="space-y-6 pt-2">
            {/* Core Metadata */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider">
                  Book Title *
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full h-10 px-3.5 rounded-xl border border-rose-pink/25 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider">
                  Subtitle
                </label>
                <input
                  type="text"
                  value={form.subtitle}
                  onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                  className="w-full h-10 px-3.5 rounded-xl border border-rose-pink/25 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider">
                  Author
                </label>
                <input
                  type="text"
                  value={form.author}
                  onChange={(e) => setForm({ ...form, author: e.target.value })}
                  className="w-full h-10 px-3.5 rounded-xl border border-rose-pink/25 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider">
                  Genre
                </label>
                <input
                  type="text"
                  value={form.genre}
                  onChange={(e) => setForm({ ...form, genre: e.target.value })}
                  className="w-full h-10 px-3.5 rounded-xl border border-rose-pink/25 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider">
                  Recommended Age Group
                </label>
                <input
                  type="text"
                  value={form.ageGroup}
                  onChange={(e) => setForm({ ...form, ageGroup: e.target.value })}
                  placeholder="e.g. Ages 6–10"
                  className="w-full h-10 px-3.5 rounded-xl border border-rose-pink/25 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider">
                  Book Type
                </label>
                <select
                  value={form.bookType}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      bookType: e.target.value as BookLayoutType,
                    })
                  }
                  className="w-full h-10 px-3.5 rounded-xl border border-rose-pink/25 text-sm bg-white"
                >
                  <option value="illustrated">Illustrated Storybook</option>
                  <option value="picture">Picture Book</option>
                  <option value="reading">Reading Book</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider">
                  Publication Visibility
                </label>
                <select
                  value={form.visibility}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      visibility: e.target.value as BookVisibility,
                    })
                  }
                  className="w-full h-10 px-3.5 rounded-xl border border-rose-pink/25 text-sm bg-white"
                >
                  <option value="published">Published (Live on Books Page)</option>
                  <option value="draft">Draft (Studio Only)</option>
                  <option value="unpublished">Unpublished (Hidden)</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider">
                  Page Length Label
                </label>
                <input
                  type="text"
                  value={form.pages}
                  onChange={(e) => setForm({ ...form, pages: e.target.value })}
                  placeholder="e.g. 120 Pages"
                  className="w-full h-10 px-3.5 rounded-xl border border-rose-pink/25 text-sm"
                />
              </div>
            </div>

            {/* Toggles */}
            <div className="flex flex-wrap gap-6 p-4 rounded-2xl bg-rose-pink/5 border border-rose-pink/15">
              <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isFree}
                  onChange={(e) => setForm({ ...form, isFree: e.target.checked })}
                  className="rounded"
                />
                Free Digital Book (immediate Flipbook access)
              </label>
              <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.hasFlipbook}
                  onChange={(e) =>
                    setForm({ ...form, hasFlipbook: e.target.checked })
                  }
                  className="rounded"
                />
                Interactive Flipbook Enabled
              </label>
              <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  className="rounded"
                />
                Featured Book
              </label>
            </div>

            {/* Cover & Amazon URL */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider">
                  Custom Cover Image URL (HTTPS)
                </label>
                <input
                  type="url"
                  value={form.coverUrl}
                  onChange={(e) => setForm({ ...form, coverUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full h-10 px-3.5 rounded-xl border border-rose-pink/25 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider">
                  Or Studio Cover Preset
                </label>
                <select
                  value={form.coverImageId}
                  onChange={(e) =>
                    setForm({ ...form, coverImageId: e.target.value })
                  }
                  className="w-full h-10 px-3.5 rounded-xl border border-rose-pink/25 text-sm bg-white"
                >
                  {PlaceHolderImages.map((img) => (
                    <option key={img.id} value={img.id}>
                      {img.id}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-2 space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider">
                  Verified Amazon Hard-Copy Product URL
                </label>
                <input
                  type="url"
                  value={form.amazonUrl}
                  onChange={(e) => setForm({ ...form, amazonUrl: e.target.value })}
                  placeholder="https://www.amazon.com/dp/..."
                  className="w-full h-10 px-3.5 rounded-xl border border-rose-pink/25 text-sm"
                />
                <p className="text-[11px] text-muted-foreground">
                  {form.amazonUrl.trim()
                    ? hasVerifiedAmazonUrl(form.amazonUrl)
                      ? 'Verified Amazon product link — Order Hard Copy on Amazon button will be enabled.'
                      : 'Please enter a full Amazon product URL (e.g. https://www.amazon.com/dp/...). Generic homepage links remain disabled.'
                    : 'Leave blank if a physical edition is not yet listed on Amazon.'}
                </p>
              </div>
            </div>

            {/* Descriptions */}
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider">
                  Short Description (Card Copy) *
                </label>
                <textarea
                  rows={2}
                  required
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="w-full p-3 rounded-xl border border-rose-pink/25 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider">
                  Full Synopsis
                </label>
                <textarea
                  rows={3}
                  value={form.fullSynopsis}
                  onChange={(e) =>
                    setForm({ ...form, fullSynopsis: e.target.value })
                  }
                  className="w-full p-3 rounded-xl border border-rose-pink/25 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider">
                    Excerpt Quote
                  </label>
                  <input
                    type="text"
                    value={form.excerpt}
                    onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                    className="w-full h-10 px-3.5 rounded-xl border border-rose-pink/25 text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider">
                    Themes (comma separated)
                  </label>
                  <input
                    type="text"
                    value={form.themesCsv}
                    onChange={(e) =>
                      setForm({ ...form, themesCsv: e.target.value })
                    }
                    className="w-full h-10 px-3.5 rounded-xl border border-rose-pink/25 text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Story Pages Editor */}
            <div className="space-y-4 pt-2 border-t border-rose-pink/15">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-headline text-xl text-foreground">
                    Flipbook Story Pages ({form.storyPages.length})
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Configure artwork and story prose for each spread in the reader.
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={addStoryPage}
                  className="rounded-full border-rose-pink text-rose-pink text-xs font-bold uppercase"
                >
                  <Plus className="mr-1 w-3.5 h-3.5" /> Add Spread
                </Button>
              </div>

              <div className="space-y-4">
                {form.storyPages.map((page, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-pearl-white/70 border border-rose-pink/15 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-rose-pink">
                        Spread {idx + 1}
                      </span>
                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          disabled={idx === 0}
                          onClick={() => moveStoryPage(idx, -1)}
                          className="h-7 w-7"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          disabled={idx === form.storyPages.length - 1}
                          onClick={() => moveStoryPage(idx, 1)}
                          className="h-7 w-7"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          disabled={form.storyPages.length <= 1}
                          onClick={() => removeStoryPage(idx)}
                          className="h-7 w-7 text-destructive"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <input
                        type="text"
                        placeholder="Chapter / Spread Title"
                        value={page.chapterTitle}
                        onChange={(e) =>
                          updateStoryPage(idx, { chapterTitle: e.target.value })
                        }
                        className="h-9 px-3 rounded-xl border border-rose-pink/20 text-xs bg-white"
                      />
                      <select
                        value={page.illustrationId}
                        onChange={(e) =>
                          updateStoryPage(idx, { illustrationId: e.target.value })
                        }
                        className="h-9 px-3 rounded-xl border border-rose-pink/20 text-xs bg-white"
                      >
                        <option value="">No preset illustration</option>
                        {PlaceHolderImages.map((img) => (
                          <option key={img.id} value={img.id}>
                            Artwork: {img.id}
                          </option>
                        ))}
                      </select>
                      <input
                        type="url"
                        placeholder="Or Custom Illustration URL"
                        value={page.illustrationUrl || ''}
                        onChange={(e) =>
                          updateStoryPage(idx, {
                            illustrationUrl: e.target.value,
                          })
                        }
                        className="h-9 px-3 rounded-xl border border-rose-pink/20 text-xs bg-white"
                      />
                    </div>

                    <input
                      type="text"
                      placeholder="Illustration Caption"
                      value={page.illustrationCaption}
                      onChange={(e) =>
                        updateStoryPage(idx, {
                          illustrationCaption: e.target.value,
                        })
                      }
                      className="w-full h-9 px-3 rounded-xl border border-rose-pink/20 text-xs bg-white"
                    />

                    <textarea
                      rows={3}
                      placeholder="Story text for this spread (optional for Picture Books)..."
                      value={page.text}
                      onChange={(e) =>
                        updateStoryPage(idx, { text: e.target.value })
                      }
                      className="w-full p-3 rounded-xl border border-rose-pink/20 text-sm bg-white"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-rose-pink/15">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditorOpen(false)}
                className="rounded-full px-6"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={savingBook}
                className="bg-rose-pink text-white hover:bg-rose-pink/90 rounded-full px-8 text-xs font-bold uppercase tracking-widest"
              >
                {savingBook ? 'Saving...' : form.isNew ? 'Create Book' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deletingBookId)}
        onOpenChange={(open) => {
          if (!open) setDeletingBookId(null);
        }}
      >
        <DialogContent className="max-w-md rounded-3xl bg-white p-6">
          <DialogHeader>
            <DialogTitle className="font-headline text-2xl">
              Delete Publication?
            </DialogTitle>
            <DialogDescription>
              This removes the book from Publishing Studio and the public Books catalog.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeletingBookId(null)}
              className="rounded-full"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmDelete}
              className="rounded-full"
            >
              Delete Book
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Flipbook Preview */}
      {previewBook && (
        <FlipbookReader
          book={previewBook}
          coverUrl={
            getBookImage(
              previewBook.coverImageId || previewBook.id,
              previewBook.coverUrl
            ).imageUrl
          }
          open={Boolean(previewBook)}
          onOpenChange={(isOpen) => {
            if (!isOpen) setPreviewBook(null);
          }}
        />
      )}

      <Footer />
    </div>
  );
}
