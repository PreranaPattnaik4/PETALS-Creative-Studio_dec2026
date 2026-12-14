"use client";

import React, { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/components/AuthProvider';
import { useToast } from '@/hooks/use-toast';
import { Library, Lock, LogIn, UserPlus } from 'lucide-react';

interface CustomerAuthDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reason?: string;
  defaultMode?: 'signin' | 'register';
}

export function CustomerAuthDialog({
  open,
  onOpenChange,
  reason,
  defaultMode = 'signin',
}: CustomerAuthDialogProps) {
  const { signInWithEmail, registerWithEmail } = useAuth();
  const { toast } = useToast();

  const [tab, setTab] = useState<'signin' | 'register'>(defaultMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setTab(defaultMode);
    setErrorMsg('');
  }, [defaultMode, open]);

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;
    setBusy(true);
    setErrorMsg('');
    try {
      await signInWithEmail(email, password);
      toast({
        title: 'Welcome back!',
        description: 'Your personal My Library shelf is ready.',
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setBusy(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;
    setBusy(true);
    setErrorMsg('');
    try {
      await registerWithEmail(name, email, password);
      toast({
        title: 'Welcome to PETALS!',
        description: 'Your reader account is active and My Library is ready.',
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-[2rem] border border-rose-pink/20 bg-white/95 backdrop-blur-xl p-7 shadow-2xl">
        <DialogHeader className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-rose-pink/15 text-rose-pink flex items-center justify-center mx-auto">
            <Library className="w-6 h-6" />
          </div>
          <DialogTitle className="font-headline text-3xl text-foreground">
            PETALS Reader Account
          </DialogTitle>
          <DialogDescription className="font-headline italic text-base text-muted-foreground">
            {reason ||
              'Sign in or create a reader account to save stories and track reading progress in My Library.'}
          </DialogDescription>
        </DialogHeader>

        <Tabs
          value={tab}
          onValueChange={(v) => {
            setTab(v as 'signin' | 'register');
            setErrorMsg('');
          }}
          className="pt-2"
        >
          <TabsList className="grid grid-cols-2 rounded-full bg-rose-pink/10 p-1">
            <TabsTrigger
              value="signin"
              className="rounded-full text-xs font-bold uppercase tracking-wider data-[state=active]:bg-white data-[state=active]:text-rose-pink"
            >
              <LogIn className="w-3.5 h-3.5 mr-1.5" /> Sign In
            </TabsTrigger>
            <TabsTrigger
              value="register"
              className="rounded-full text-xs font-bold uppercase tracking-wider data-[state=active]:bg-white data-[state=active]:text-rose-pink"
            >
              <UserPlus className="w-3.5 h-3.5 mr-1.5" /> Create Account
            </TabsTrigger>
          </TabsList>

          <TabsContent value="signin" className="pt-4">
            <form onSubmit={handleEmailSignIn} className="space-y-3">
              <div className="space-y-1">
                <Label htmlFor="auth-signin-email" className="text-xs font-semibold">
                  Email
                </Label>
                <Input
                  id="auth-signin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="rounded-xl"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="auth-signin-password" className="text-xs font-semibold">
                  Password
                </Label>
                <Input
                  id="auth-signin-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="rounded-xl"
                />
              </div>
              {errorMsg && (
                <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl p-2.5">
                  {errorMsg}
                </p>
              )}
              <Button
                type="submit"
                disabled={busy}
                className="w-full h-11 rounded-full bg-rose-pink text-white hover:bg-rose-pink/90 text-xs font-bold uppercase tracking-widest"
              >
                <Lock className="w-3.5 h-3.5 mr-2" /> Sign In
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="register" className="pt-4">
            <form onSubmit={handleRegister} className="space-y-3">
              <div className="space-y-1">
                <Label htmlFor="auth-reg-name" className="text-xs font-semibold">
                  Reader Name
                </Label>
                <Input
                  id="auth-reg-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="rounded-xl"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="auth-reg-email" className="text-xs font-semibold">
                  Email
                </Label>
                <Input
                  id="auth-reg-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="rounded-xl"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="auth-reg-password" className="text-xs font-semibold">
                  Password
                </Label>
                <Input
                  id="auth-reg-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="rounded-xl"
                />
              </div>
              {errorMsg && (
                <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl p-2.5">
                  {errorMsg}
                </p>
              )}
              <Button
                type="submit"
                disabled={busy}
                className="w-full h-11 rounded-full bg-rose-pink text-white hover:bg-rose-pink/90 text-xs font-bold uppercase tracking-widest"
              >
                <UserPlus className="w-3.5 h-3.5 mr-2" /> Create Free Account
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
