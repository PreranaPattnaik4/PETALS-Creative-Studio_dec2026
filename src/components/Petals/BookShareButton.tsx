"use client";

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import {
  Share2,
  Instagram,
  Bookmark,
  Copy,
  Check,
  Download,
  ExternalLink,
  RotateCcw,
  Sparkles,
  MessageCircle,
  Globe,
  RefreshCw,
} from 'lucide-react';
import { toPng } from 'html-to-image';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import type { BookItem } from '@/lib/books-data';
import { cn } from '@/lib/utils';

interface BookShareButtonProps {
  book: BookItem;
  imageUrl: string;
  variant?: 'default' | 'outline' | 'icon';
  className?: string;
}

export function BookShareButton({
  book,
  imageUrl,
  variant = 'outline',
  className,
}: BookShareButtonProps) {
  const { toast } = useToast();
  const storyCardRef = useRef<HTMLDivElement>(null);

  const [open, setOpen] = useState(false);
  const [siteOrigin, setSiteOrigin] = useState('https://petalsstudio.com');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setSiteOrigin(window.location.origin);
    }
  }, []);

  const bookUrl = `${siteOrigin}/books/${book.id}`;
  const hashtagLine = book.hashtags.map((tag) => `#${tag}`).join(' ');

  const defaultInstagramTemplate = useMemo(
    () =>
      `✨ Currently lost in "${book.title}" by PETALS Creative Studio 🌸\n\n${book.excerpt}\n\n📖 ${book.subtitle} • ${book.genre}\n${book.description}\n\nRead & explore the world:\n🔗 ${bookUrl}\n\n${hashtagLine}`,
    [book.title, book.excerpt, book.subtitle, book.genre, book.description, bookUrl, hashtagLine]
  );

  const defaultPinterestTemplate = useMemo(
    () =>
      `${book.title} — ${book.subtitle} | PETALS Creative Studio\n\n${book.description}\n\n${book.excerpt}\n\nThemes: ${book.themes.join(' • ')}\nExplore the storybook: ${bookUrl}\n\n${hashtagLine}`,
    [book.title, book.subtitle, book.description, book.excerpt, book.themes, bookUrl, hashtagLine]
  );

  const defaultSocialTemplate = useMemo(
    () =>
      `🌸 "${book.title}" (${book.subtitle}) by PETALS Creative Studio — ${book.description}\n\n${book.excerpt}\n\nExplore the story: ${bookUrl}`,
    [book.title, book.subtitle, book.description, book.excerpt, bookUrl]
  );

  const [instagramCaption, setInstagramCaption] = useState(defaultInstagramTemplate);
  const [pinterestDescription, setPinterestDescription] = useState(defaultPinterestTemplate);
  const [socialPost, setSocialPost] = useState(defaultSocialTemplate);

  useEffect(() => {
    setInstagramCaption(defaultInstagramTemplate);
    setPinterestDescription(defaultPinterestTemplate);
    setSocialPost(defaultSocialTemplate);
  }, [defaultInstagramTemplate, defaultPinterestTemplate, defaultSocialTemplate]);

  const copyToClipboard = async (text: string, key: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      toast({
        title: `${label} Copied!`,
        description: 'Ready to paste and share your favorite PETALS story.',
      });
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      toast({
        variant: 'destructive',
        title: 'Copy Failed',
        description: 'Please copy the text directly from the template box.',
      });
    }
  };

  const downloadFallbackCard = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 1080, 1920);
    grad.addColorStop(0, '#FFF9F5');
    grad.addColorStop(0.5, '#F5E4D7');
    grad.addColorStop(1, '#EBD4C4');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1920);

    ctx.strokeStyle = 'rgba(166, 123, 91, 0.35)';
    ctx.lineWidth = 6;
    ctx.strokeRect(72, 72, 936, 1776);

    ctx.fillStyle = '#A67B5B';
    ctx.font = 'bold 38px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('PETALS', 540, 205);
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('CREATIVE STUDIO', 540, 236);

    ctx.fillStyle = '#471F26';
    ctx.font = 'bold 68px Georgia, serif';
    const titleWords = book.title.split(' ');
    let line = '';
    let y = 620;
    for (const word of titleWords) {
      const testLine = line ? `${line} ${word}` : word;
      if (ctx.measureText(testLine).width > 820) {
        ctx.fillText(line, 540, y);
        line = word;
        y += 84;
      } else {
        line = testLine;
      }
    }
    if (line) ctx.fillText(line, 540, y);

    ctx.fillStyle = '#A67B5B';
    ctx.font = 'italic 38px Georgia, serif';
    ctx.fillText(book.subtitle, 540, y + 80);

    ctx.fillStyle = '#6E4F55';
    ctx.font = 'italic 40px Georgia, serif';
    const excerptWords = book.excerpt.split(' ');
    let qLine = '';
    let qY = y + 230;
    for (const word of excerptWords) {
      const testLine = qLine ? `${qLine} ${word}` : word;
      if (ctx.measureText(testLine).width > 820) {
        ctx.fillText(qLine, 540, qY);
        qLine = word;
        qY += 56;
      } else {
        qLine = testLine;
      }
    }
    if (qLine) ctx.fillText(qLine, 540, qY);

    ctx.fillStyle = '#A67B5B';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText(`${book.genre.toUpperCase()}  •  ${book.ageGroup.toUpperCase()}`, 540, 1740);

    const url = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `${book.id}-instagram-story.png`;
    link.href = url;
    link.click();
  };

  const handleDownloadStoryCard = async () => {
    setIsDownloading(true);
    try {
      if (storyCardRef.current) {
        const dataUrl = await toPng(storyCardRef.current, {
          cacheBust: true,
          quality: 1,
          pixelRatio: 2,
          skipFonts: true,
        });
        const link = document.createElement('a');
        link.download = `${book.id}-instagram-story.png`;
        link.href = dataUrl;
        link.click();
      } else {
        downloadFallbackCard();
      }
      toast({
        title: 'Story Card Downloaded',
        description: 'Ready to upload to your Instagram Story or Pinterest board!',
      });
    } catch {
      downloadFallbackCard();
      toast({
        title: 'Story Card Downloaded',
        description: 'Saved a stylized PETALS quote card ready for Instagram Stories.',
      });
    } finally {
      setIsDownloading(false);
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `${book.title} — PETALS Creative Studio`,
          text: socialPost,
          url: bookUrl,
        });
      } catch {
        // User dismissed native share sheet
      }
    } else {
      await copyToClipboard(bookUrl, 'native-link', 'Story Link');
    }
  };

  const pinterestCreateUrl = `https://pinterest.com/pin/create/button/?url=${encodeURIComponent(
    bookUrl
  )}&media=${encodeURIComponent(imageUrl)}&description=${encodeURIComponent(
    pinterestDescription
  )}`;

  const xShareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(socialPost)}`;
  const facebookShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    bookUrl
  )}`;
  const whatsappShareUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(socialPost)}`;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {variant === 'icon' ? (
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={`Share ${book.title}`}
            className={cn(
              'rounded-xl border-rose-pink/30 text-rose-pink hover:bg-rose-pink hover:text-white transition-all',
              className
            )}
          >
            <Share2 className="w-4 h-4" />
          </Button>
        ) : (
          <Button
            type="button"
            variant={variant === 'default' ? 'default' : 'outline'}
            className={cn(
              variant === 'default'
                ? 'bg-rose-pink text-white hover:bg-rose-pink/90 rounded-full px-8 h-12 text-xs font-bold uppercase tracking-widest shadow-lg shadow-rose-pink/20'
                : 'border-rose-pink/40 text-rose-pink hover:bg-rose-pink hover:text-white rounded-full px-8 h-12 text-xs font-bold uppercase tracking-widest transition-all',
              className
            )}
          >
            <Share2 className="mr-2 w-4 h-4" /> Share Story
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="max-w-3xl p-0 overflow-hidden bg-pearl-white border border-rose-pink/20 shadow-2xl rounded-[2.5rem]">
        <div className="p-6 md:p-10 max-h-[88vh] overflow-y-auto space-y-6">
          <DialogHeader className="space-y-2 text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-pink/10 text-rose-pink text-[10px] font-bold uppercase tracking-[0.25em] w-fit">
              <Sparkles className="w-3 h-3" /> Share the Wonder
            </div>
            <DialogTitle className="font-headline text-3xl text-foreground">
              Share &ldquo;{book.title}&rdquo;
            </DialogTitle>
            <DialogDescription className="font-headline italic text-base text-muted-foreground">
              Choose a platform below for a pre-formatted caption, Pin template, and downloadable Story card.
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="instagram" className="w-full">
            <TabsList className="grid w-full grid-cols-3 bg-rose-pink/10 rounded-2xl p-1 h-auto">
              <TabsTrigger
                value="instagram"
                className="rounded-xl py-2.5 text-xs font-bold uppercase tracking-wider data-[state=active]:bg-white data-[state=active]:text-rose-pink"
              >
                <Instagram className="w-3.5 h-3.5 mr-2" /> Instagram
              </TabsTrigger>
              <TabsTrigger
                value="pinterest"
                className="rounded-xl py-2.5 text-xs font-bold uppercase tracking-wider data-[state=active]:bg-white data-[state=active]:text-rose-pink"
              >
                <Bookmark className="w-3.5 h-3.5 mr-2" /> Pinterest
              </TabsTrigger>
              <TabsTrigger
                value="social"
                className="rounded-xl py-2.5 text-xs font-bold uppercase tracking-wider data-[state=active]:bg-white data-[state=active]:text-rose-pink"
              >
                <Share2 className="w-3.5 h-3.5 mr-2" /> More & Link
              </TabsTrigger>
            </TabsList>

            {/* Instagram Tab */}
            <TabsContent value="instagram" className="mt-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                {/* Visual 9:16 Story Card Preview */}
                <div className="md:col-span-5 flex flex-col items-center gap-3">
                  <div
                    ref={storyCardRef}
                    className="relative w-full max-w-[230px] aspect-[9/16] rounded-[2rem] overflow-hidden bg-gradient-to-b from-[#FFF9F5] via-[#F7EBE1] to-[#EBD4C4] p-5 flex flex-col justify-between text-center border border-rose-pink/20 shadow-xl"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-col items-center leading-tight text-rose-pink">
                        <p className="text-[9px] font-bold uppercase tracking-[0.35em]">
                          PETALS
                        </p>
                        <p className="text-[6px] font-bold uppercase tracking-[0.3em] opacity-80">
                          CREATIVE STUDIO
                        </p>
                      </div>
                      <p className="text-[8px] uppercase tracking-widest text-muted-foreground">
                        {book.genre}
                      </p>
                    </div>

                    {imageUrl && (
                      <div className="relative w-32 aspect-[3/4] mx-auto rounded-xl overflow-hidden shadow-lg border-2 border-white/80">
                        <Image
                          src={imageUrl}
                          alt={book.title}
                          fill
                          className="object-cover"
                        />
                      </div>
                    )}

                    <div className="space-y-2">
                      <h4 className="font-headline text-sm font-bold text-foreground leading-snug">
                        {book.title}
                      </h4>
                      <p className="font-headline italic text-[10px] text-muted-foreground leading-relaxed line-clamp-3">
                        {book.excerpt}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-rose-pink/20">
                      <span className="text-[8px] font-bold uppercase tracking-[0.25em] text-rose-pink">
                        Stories That Bloom
                      </span>
                    </div>
                  </div>

                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={handleDownloadStoryCard}
                    disabled={isDownloading}
                    className="w-full max-w-[230px] rounded-xl border-rose-pink/30 text-rose-pink hover:bg-rose-pink hover:text-white text-xs font-bold uppercase tracking-wider"
                  >
                    {isDownloading ? (
                      <RefreshCw className="w-3.5 h-3.5 mr-2 animate-spin" />
                    ) : (
                      <Download className="w-3.5 h-3.5 mr-2" />
                    )}
                    Download Story Card
                  </Button>
                </div>

                {/* Pre-formatted Instagram Caption */}
                <div className="md:col-span-7 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-widest text-rose-pink">
                      Pre-formatted Caption
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setInstagramCaption(defaultInstagramTemplate)}
                      className="h-7 px-2 text-xs text-muted-foreground hover:text-rose-pink"
                    >
                      <RotateCcw className="w-3 h-3 mr-1" /> Reset
                    </Button>
                  </div>

                  <Textarea
                    value={instagramCaption}
                    onChange={(e) => setInstagramCaption(e.target.value)}
                    className="min-h-[240px] bg-white/80 border-rose-pink/20 rounded-2xl text-sm leading-relaxed"
                  />

                  <div className="flex flex-wrap gap-3">
                    <Button
                      type="button"
                      onClick={() => copyToClipboard(instagramCaption, 'ig', 'Instagram Caption')}
                      className="flex-1 bg-rose-pink text-white hover:bg-rose-pink/90 rounded-xl h-11 text-xs font-bold uppercase tracking-wider"
                    >
                      {copiedKey === 'ig' ? (
                        <Check className="w-4 h-4 mr-2" />
                      ) : (
                        <Copy className="w-4 h-4 mr-2" />
                      )}
                      Copy Caption
                    </Button>
                    <Button
                      asChild
                      variant="outline"
                      className="rounded-xl h-11 border-rose-pink/30 text-rose-pink hover:bg-rose-pink/5 text-xs font-bold uppercase tracking-wider"
                    >
                      <a
                        href="https://www.instagram.com/"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLink className="w-4 h-4 mr-2" /> Open Instagram
                      </a>
                    </Button>
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* Pinterest Tab */}
            <TabsContent value="pinterest" className="mt-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                <div className="md:col-span-5">
                  <div className="rounded-[2rem] overflow-hidden bg-white border border-rose-pink/15 shadow-lg">
                    <div className="relative aspect-[3/4] w-full bg-rose-pink/5">
                      {imageUrl && (
                        <Image
                          src={imageUrl}
                          alt={book.title}
                          fill
                          className="object-cover"
                        />
                      )}
                    </div>
                    <div className="p-4 space-y-1.5">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-rose-pink">
                        {book.genre} • {book.ageGroup}
                      </p>
                      <h4 className="font-headline text-lg text-foreground leading-tight">
                        {book.title}
                      </h4>
                      <p className="text-xs text-muted-foreground line-clamp-2 italic font-headline">
                        {book.description}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="md:col-span-7 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-widest text-rose-pink">
                      Pre-formatted Pin Description
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setPinterestDescription(defaultPinterestTemplate)}
                      className="h-7 px-2 text-xs text-muted-foreground hover:text-rose-pink"
                    >
                      <RotateCcw className="w-3 h-3 mr-1" /> Reset
                    </Button>
                  </div>

                  <Textarea
                    value={pinterestDescription}
                    onChange={(e) => setPinterestDescription(e.target.value)}
                    className="min-h-[220px] bg-white/80 border-rose-pink/20 rounded-2xl text-sm leading-relaxed"
                  />

                  <div className="flex flex-wrap gap-3">
                    <Button
                      asChild
                      className="flex-1 bg-rose-pink text-white hover:bg-rose-pink/90 rounded-xl h-11 text-xs font-bold uppercase tracking-wider"
                    >
                      <a href={pinterestCreateUrl} target="_blank" rel="noopener noreferrer">
                        <Bookmark className="w-4 h-4 mr-2" /> Pin on Pinterest
                      </a>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        copyToClipboard(pinterestDescription, 'pin', 'Pin Template')
                      }
                      className="rounded-xl h-11 border-rose-pink/30 text-rose-pink hover:bg-rose-pink/5 text-xs font-bold uppercase tracking-wider"
                    >
                      {copiedKey === 'pin' ? (
                        <Check className="w-4 h-4 mr-2" />
                      ) : (
                        <Copy className="w-4 h-4 mr-2" />
                      )}
                      Copy Text
                    </Button>
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* More Platforms & Direct Link Tab */}
            <TabsContent value="social" className="mt-6 space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-widest text-rose-pink">
                  Pre-formatted Story Blurb
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setSocialPost(defaultSocialTemplate)}
                  className="h-7 px-2 text-xs text-muted-foreground hover:text-rose-pink"
                >
                  <RotateCcw className="w-3 h-3 mr-1" /> Reset
                </Button>
              </div>

              <Textarea
                value={socialPost}
                onChange={(e) => setSocialPost(e.target.value)}
                className="min-h-[140px] bg-white/80 border-rose-pink/20 rounded-2xl text-sm leading-relaxed"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Button
                  asChild
                  variant="outline"
                  className="rounded-xl h-11 border-rose-pink/25 hover:bg-rose-pink hover:text-white text-xs font-bold uppercase tracking-wider"
                >
                  <a href={whatsappShareUrl} target="_blank" rel="noopener noreferrer">
                    <MessageCircle className="w-4 h-4 mr-2" /> Share on WhatsApp
                  </a>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="rounded-xl h-11 border-rose-pink/25 hover:bg-rose-pink hover:text-white text-xs font-bold uppercase tracking-wider"
                >
                  <a href={xShareUrl} target="_blank" rel="noopener noreferrer">
                    <Globe className="w-4 h-4 mr-2" /> Share on X
                  </a>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="rounded-xl h-11 border-rose-pink/25 hover:bg-rose-pink hover:text-white text-xs font-bold uppercase tracking-wider"
                >
                  <a href={facebookShareUrl} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="w-4 h-4 mr-2" /> Share on Facebook
                  </a>
                </Button>
                <Button
                  type="button"
                  onClick={handleNativeShare}
                  variant="outline"
                  className="rounded-xl h-11 border-rose-pink/25 hover:bg-rose-pink hover:text-white text-xs font-bold uppercase tracking-wider"
                >
                  <Share2 className="w-4 h-4 mr-2" /> Quick Share
                </Button>
              </div>

              <div className="flex items-center gap-2 p-2 pl-4 rounded-2xl bg-white/80 border border-rose-pink/15">
                <span className="text-xs text-muted-foreground truncate flex-1">{bookUrl}</span>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => copyToClipboard(bookUrl, 'link', 'Story Link')}
                  className="bg-rose-pink text-white hover:bg-rose-pink/90 rounded-xl text-xs font-bold uppercase tracking-wider"
                >
                  {copiedKey === 'link' ? (
                    <Check className="w-3.5 h-3.5 mr-1.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 mr-1.5" />
                  )}
                  Copy Link
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}
