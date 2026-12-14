"use client";

import React from 'react';
import { Button } from '@/components/ui/button';
import { RefreshCw, Sparkles } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('PETALS Application Error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-pearl-white flex items-center justify-center p-6">
          <div className="max-w-lg w-full glass-morphism rounded-[2.5rem] p-10 text-center space-y-6 border border-rose-pink/20 shadow-2xl">
            <div className="w-14 h-14 rounded-full bg-rose-pink/15 text-rose-pink flex items-center justify-center mx-auto">
              <Sparkles className="w-7 h-7" />
            </div>
            <div className="space-y-2">
              <h2 className="font-headline text-3xl text-foreground">
                A Gentle Pause in the Studio
              </h2>
              <p className="font-headline italic text-muted-foreground text-lg">
                Something unexpected happened while loading this sanctuary.
              </p>
            </div>
            <Button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                if (typeof window !== 'undefined') window.location.reload();
              }}
              className="bg-rose-pink text-white rounded-full px-8 h-11 text-xs font-bold uppercase tracking-widest"
            >
              <RefreshCw className="w-4 h-4 mr-2" /> Reload Page
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
