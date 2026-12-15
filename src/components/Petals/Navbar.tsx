
"use client";

import Link from 'next/link';
import Image from 'next/image';
import { Button } from "@/components/ui/button";
import { Menu, X, Wand2, Users, Library, Search, ChevronDown, Share2, Mail } from "lucide-react";
import { useState, useEffect, useRef } from 'react';
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { motion, AnimatePresence } from "framer-motion";
import { useLibrary } from "@/hooks/use-library";
import { NavBookSearch } from "@/components/Petals/NavBookSearch";

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const mobileSearchRef = useRef<HTMLInputElement>(null);
  const logoImg = PlaceHolderImages.find(img => img.id === 'petals-logo');
  const { hydrated, savedIds } = useLibrary();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'Books', href: '/books' },
    { name: 'My Library', href: '/library', icon: Library, badge: hydrated && savedIds.length > 0 ? savedIds.length : undefined },
    { name: 'Videos', href: '/videos' },
    { name: 'Creator Studio', href: '/creator', icon: Wand2 },
    { name: 'About', href: '/about' },
  ];

  const handleOpenMobileSearch = () => {
    setIsOpen(true);
    setTimeout(() => {
      mobileSearchRef.current?.focus();
    }, 120);
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'py-4 glass-morphism mx-4 xl:mx-6 mt-4 rounded-full shadow-[0_20px_50px_rgba(166,123,91,0.15)]' : 'py-6 bg-transparent'}`}>
      <div className="container mx-auto px-4 xl:px-8 flex justify-between items-center gap-3">
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="relative w-10 h-10 overflow-hidden rounded-full border border-rose-pink/20 transition-transform duration-500 group-hover:scale-110 shadow-sm">
            <Image 
              src={logoImg?.imageUrl || ""} 
              alt="PETALS CREATIVE STUDIO Logo" 
              fill 
              className="object-cover"
              data-ai-hint="logo"
            />
          </div>
          <div className="flex flex-col">
            <span className="font-headline text-2xl xl:text-3xl tracking-widest uppercase font-bold">PETALS</span>
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground -mt-1 font-bold whitespace-nowrap">CREATIVE STUDIO</span>
          </div>
        </Link>

        {/* Desktop Links & Book Search */}
        <div className="hidden lg:flex items-center gap-4 xl:gap-7 min-w-0">
          <div className="flex items-center gap-4 xl:gap-6">
            {navLinks.map((link) => (
              <Link 
                key={link.name} 
                href={link.href} 
                className={`whitespace-nowrap text-sm xl:text-base font-bold uppercase tracking-wide xl:tracking-wider hover:text-rose-pink transition-colors flex items-center gap-1.5 ${link.name === 'Creator Studio' || link.name === 'My Library' ? 'text-rose-pink' : 'text-foreground/85'}`}
              >
                {link.icon && <link.icon className="w-4 h-4 xl:w-4.5 xl:h-4.5 shrink-0" />}
                {link.name}
                {link.badge !== undefined && (
                  <span className="ml-1 px-2 py-0.5 rounded-full bg-rose-pink/15 text-rose-pink text-xs font-bold leading-none">
                    {link.badge}
                  </span>
                )}
              </Link>
            ))}
          </div>

          <NavBookSearch className="w-40 xl:w-56 shrink-0" />
          
          {/* Get in Touch Tab with Community & Social Sub-menu */}
          <div className="relative group/contact shrink-0">
            <Button asChild size="default" className="bg-rose-pink text-white hover:bg-rose-pink/90 rounded-full px-5 xl:px-6 h-10 xl:h-11 text-sm xl:text-base font-extrabold uppercase tracking-wider shadow-lg shadow-rose-pink/20 whitespace-nowrap">
              <Link href="/contact" className="flex items-center gap-1.5">
                Get in Touch
                <ChevronDown className="w-4 h-4 xl:w-4.5 xl:h-4.5 opacity-80 transition-transform group-hover/contact:rotate-180" />
              </Link>
            </Button>

            <div className="invisible opacity-0 translate-y-1 group-hover/contact:visible group-hover/contact:opacity-100 group-hover/contact:translate-y-0 group-focus-within/contact:visible group-focus-within/contact:opacity-100 group-focus-within/contact:translate-y-0 transition-all duration-200 absolute right-0 top-full pt-2.5 w-56 z-50">
              <div className="rounded-2xl bg-white/95 backdrop-blur-xl border border-rose-pink/20 shadow-2xl p-2.5 space-y-1">
                <Link
                  href="/contact"
                  className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-bold uppercase tracking-wider text-foreground hover:bg-rose-pink/10 hover:text-rose-pink transition-colors"
                >
                  <Mail className="w-4 h-4 text-rose-pink" />
                  Contact Us
                </Link>
                <Link
                  href="/contact#community"
                  className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-bold uppercase tracking-wider text-foreground hover:bg-rose-pink/10 hover:text-rose-pink transition-colors"
                >
                  <Users className="w-4 h-4 text-rose-pink" />
                  Community
                </Link>
                <Link
                  href="/contact#social"
                  className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-bold uppercase tracking-wider text-foreground hover:bg-rose-pink/10 hover:text-rose-pink transition-colors"
                >
                  <Share2 className="w-4 h-4 text-rose-pink" />
                  Social Media
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Actions */}
        <div className="flex lg:hidden items-center gap-3">
          <button
            type="button"
            onClick={handleOpenMobileSearch}
            aria-label="Search books by title or genre"
            className="w-10 h-10 rounded-full bg-white/70 border border-rose-pink/20 flex items-center justify-center text-rose-pink hover:bg-rose-pink hover:text-white transition-colors"
          >
            <Search className="w-4.5 h-4.5" />
          </button>
          <button
            type="button"
            className="text-foreground p-1"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle navigation menu"
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full left-4 right-4 sm:left-6 sm:right-6 mt-4 glass-morphism rounded-[2rem] p-6 sm:p-8 lg:hidden shadow-2xl"
          >
            <div className="flex flex-col gap-5 text-center">
              <NavBookSearch
                inputRef={mobileSearchRef}
                onNavigate={() => setIsOpen(false)}
                align="left"
                className="w-full"
              />

              {navLinks.map((link) => (
                <Link 
                  key={link.name} 
                  href={link.href} 
                  onClick={() => setIsOpen(false)}
                  className="text-2xl font-headline font-bold hover:text-rose-pink flex items-center justify-center gap-2 py-1"
                >
                  {link.icon && <link.icon className="w-5 h-5" />}
                  {link.name}
                  {link.badge !== undefined && (
                    <span className="px-2.5 py-0.5 rounded-full bg-rose-pink/15 text-rose-pink text-xs font-bold">
                      {link.badge}
                    </span>
                  )}
                </Link>
              ))}
              <div className="flex flex-col gap-3 pt-2">
                <Button asChild size="default" className="bg-rose-pink text-white rounded-full h-12 sm:h-14 text-base font-extrabold uppercase tracking-wider">
                  <Link href="/contact" onClick={() => setIsOpen(false)}>Get in Touch</Link>
                </Button>
                <div className="grid grid-cols-2 gap-3">
                  <Button asChild variant="outline" size="default" className="border-rose-pink/30 text-rose-pink rounded-full h-11 text-xs sm:text-sm font-bold uppercase tracking-wider">
                    <Link href="/contact#community" onClick={() => setIsOpen(false)}>
                      <Users className="w-4 h-4 mr-1.5" /> Community
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="default" className="border-rose-pink/30 text-rose-pink rounded-full h-11 text-xs sm:text-sm font-bold uppercase tracking-wider">
                    <Link href="/contact#social" onClick={() => setIsOpen(false)}>
                      <Share2 className="w-4 h-4 mr-1.5" /> Social Media
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
