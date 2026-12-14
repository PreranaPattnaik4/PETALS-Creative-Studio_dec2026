"use client";

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Eye, EyeOff, Sparkles, ArrowRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface GalleryPasswordGateProps {
  onUnlock: (token: string) => void;
}

export function GalleryPasswordGate({ onUnlock }: GalleryPasswordGateProps) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setError('Please enter the gallery password.');
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/gallery-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await response.json();

      if (!response.ok || !data?.token) {
        setError(data?.error || 'Incorrect password. Please try again.');
        setIsSubmitting(false);
        return;
      }

      onUnlock(data.token);
    } catch {
      setError('Unable to verify password right now. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <section className="py-24 md:py-32 px-6">
      <div className="container mx-auto max-w-lg">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative glass-morphism rounded-[3rem] p-8 md:p-12 border border-rose-pink/20 shadow-2xl text-center space-y-8"
        >
          <div className="mx-auto w-16 h-16 rounded-2xl bg-rose-pink/10 text-rose-pink flex items-center justify-center border border-rose-pink/20 shadow-sm">
            <Lock className="w-7 h-7" />
          </div>

          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-rose-pink/10 text-rose-pink text-[10px] font-bold uppercase tracking-[0.3em] border border-rose-pink/20">
              <Sparkles className="w-3.5 h-3.5" /> Private Studio Gallery
            </div>
            <h1 className="font-headline text-4xl md:text-5xl text-foreground leading-tight">
              Enter the <span className="italic text-rose-pink">Sanctuary</span>
            </h1>
            <p className="text-muted-foreground font-headline italic text-lg">
              Please enter the gallery password to view the Enchanted Illustrations collection.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 text-left">
            <div className="relative">
              <Input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Enter gallery password..."
                aria-label="Gallery password"
                autoComplete="current-password"
                disabled={isSubmitting}
                className="h-12 pr-12 rounded-2xl bg-white/80 border-rose-pink/20 focus-visible:ring-rose-pink text-base"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-rose-pink transition-colors p-1"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {error && (
              <p role="alert" className="text-sm text-destructive font-medium text-center">
                {error}
              </p>
            )}

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-12 rounded-2xl bg-rose-pink hover:bg-rose-pink/90 text-white font-bold uppercase tracking-widest text-xs shadow-lg shadow-rose-pink/20 group"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 w-4 h-4 animate-spin" /> Unlocking...
                </>
              ) : (
                <>
                  Unlock Gallery <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </Button>
          </form>
        </motion.div>
      </div>
    </section>
  );
}
