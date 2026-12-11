
"use client";

import { Navbar } from "@/components/Petals/Navbar";
import { Footer } from "@/components/Petals/Footer";
import { FloatingPetals } from "@/components/Petals/FloatingPetals";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Mail,
  Phone,
  MapPin,
  Send,
  Users,
  ExternalLink,
  Instagram,
  Facebook,
  Youtube,
  Linkedin,
  Twitter,
  Bookmark,
  AtSign,
  MessageCircle,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

const WHATSAPP_COMMUNITY_URL = "https://chat.whatsapp.com/LOI56PpgVYZ7MoM270xFhO";

const socialChannels = [
  {
    name: "Instagram",
    handle: "@petalsstudio",
    icon: Instagram,
    href: "https://instagram.com",
    hoverClass: "hover:border-rose-pink/50 hover:bg-rose-pink/5",
  },
  {
    name: "Facebook",
    handle: "PETALS Creative Studio",
    icon: Facebook,
    href: "https://facebook.com",
    hoverClass: "hover:border-blue-500/40 hover:bg-blue-50/70",
  },
  {
    name: "YouTube",
    handle: "PETALS Animations",
    icon: Youtube,
    href: "https://youtube.com",
    hoverClass: "hover:border-red-500/40 hover:bg-red-50/70",
  },
  {
    name: "Pinterest",
    handle: "PETALS Story Art",
    icon: Bookmark,
    href: "https://pinterest.com",
    hoverClass: "hover:border-red-500/40 hover:bg-red-50/70",
  },
  {
    name: "X (Twitter)",
    handle: "@petalsstudio",
    icon: Twitter,
    href: "https://x.com",
    hoverClass: "hover:border-foreground/30 hover:bg-black/5",
  },
  {
    name: "Threads",
    handle: "@petalsstudio",
    icon: AtSign,
    href: "https://threads.net",
    hoverClass: "hover:border-foreground/30 hover:bg-black/5",
  },
  {
    name: "LinkedIn",
    handle: "PETALS Creative Studio",
    icon: Linkedin,
    href: "https://linkedin.com",
    hoverClass: "hover:border-blue-600/40 hover:bg-blue-50/70",
  },
  {
    name: "WhatsApp",
    handle: "Reader Circle",
    icon: MessageCircle,
    href: WHATSAPP_COMMUNITY_URL,
    hoverClass: "hover:border-emerald-500/40 hover:bg-emerald-50/70",
  },
  {
    name: "Amazon Books",
    handle: "PETALS Store",
    icon: ShoppingBag,
    href: "https://www.amazon.com",
    hoverClass: "hover:border-amber-500/40 hover:bg-amber-50/70",
  },
];

export default function ContactPage() {
  const { toast } = useToast();
  const [newsletterEmail, setNewsletterEmail] = useState("");

  const handleContactSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.currentTarget.reset();
    toast({
      title: "Message Sent",
      description: "Thank you for reaching out to PETALS Creative Studio. We will respond soon.",
    });
  };

  const handleSubscribe = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterEmail("");
    toast({
      title: "Subscribed!",
      description: "Welcome to the PETALS Garden.",
    });
  };
  return (
    <div className="min-h-screen bg-pearl-white">
      <FloatingPetals />
      <Navbar />
      
      <main className="relative pt-40 pb-24">
        <div className="container mx-auto px-6 max-w-5xl">
          <div className="text-center mb-16 space-y-4">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-headline text-5xl md:text-6xl"
            >
              Get in Touch
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-xl text-muted-foreground italic font-headline"
            >
              Reach out, join our reader community, and follow our blooming worlds.
            </motion.p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            {/* Contact Info + Community Card */}
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="space-y-6"
            >
              <div className="glass-morphism rounded-3xl p-8 space-y-6">
                <h3 className="font-headline text-2xl">Get in Touch</h3>
                <div className="space-y-4">
                  <div className="flex items-center gap-4 text-muted-foreground">
                    <div className="w-10 h-10 rounded-full bg-rose-pink/10 flex items-center justify-center text-rose-pink">
                      <Mail className="w-5 h-5" />
                    </div>
                    <span>hello@petalsstudio.com</span>
                  </div>
                  <div className="flex items-center gap-4 text-muted-foreground">
                    <div className="w-10 h-10 rounded-full bg-rose-pink/10 flex items-center justify-center text-rose-pink">
                      <Phone className="w-5 h-5" />
                    </div>
                    <span>+1 (555) 123-4567</span>
                  </div>
                  <div className="flex items-center gap-4 text-muted-foreground">
                    <div className="w-10 h-10 rounded-full bg-rose-pink/10 flex items-center justify-center text-rose-pink">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <span>123 Magic Avenue, Storytown</span>
                  </div>
                </div>
              </div>

              {/* Community Card (Moved under Get in Touch) */}
              <div
                id="community"
                className="glass-morphism rounded-3xl p-8 space-y-5 border border-rose-pink/20 scroll-mt-32"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-rose-pink/10 flex items-center justify-center text-rose-pink">
                      <Users className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-headline text-2xl text-foreground">PETALS Community</h3>
                      <p className="text-[11px] font-bold uppercase tracking-widest text-rose-pink">
                        Readers &amp; Dreamers Circle
                      </p>
                    </div>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground font-headline italic leading-relaxed">
                  Join fellow story lovers, parents, and young dreamers for early book previews, behind-the-scenes illustrations, and live studio updates.
                </p>
                <Button
                  asChild
                  className="w-full sm:w-auto bg-rose-pink text-white hover:bg-rose-pink/90 rounded-full px-7 h-11 text-xs font-bold uppercase tracking-widest shadow-lg shadow-rose-pink/20"
                >
                  <a href={WHATSAPP_COMMUNITY_URL} target="_blank" rel="noopener noreferrer">
                    <Users className="w-4 h-4 mr-2" /> Join Community <ExternalLink className="w-3.5 h-3.5 ml-2 opacity-80" />
                  </a>
                </Button>
              </div>
            </motion.div>

            {/* Form */}
            <motion.div 
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <form onSubmit={handleContactSubmit} className="glass-morphism rounded-3xl p-8 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Name</label>
                    <Input required placeholder="Your Name" className="bg-white/50" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Email</label>
                    <Input required type="email" placeholder="Your Email" className="bg-white/50" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Subject</label>
                  <Input required placeholder="How can we help?" className="bg-white/50" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Message</label>
                  <Textarea required placeholder="Your magical message..." className="bg-white/50 min-h-[150px]" />
                </div>
                <Button type="submit" className="w-full bg-rose-pink text-white rounded-xl h-12 shadow-lg hover:bg-rose-pink/90">
                  <Send className="w-4 h-4 mr-2" /> Send Message
                </Button>
              </form>
            </motion.div>
          </div>

          {/* Small Social Media Section */}
          <motion.section
            id="social"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-14 glass-morphism rounded-3xl p-7 md:p-9 border border-rose-pink/15 scroll-mt-32"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.25em] text-rose-pink">
                  <Sparkles className="w-3.5 h-3.5" /> Follow PETALS Creative Studio
                </div>
                <h2 className="font-headline text-2xl md:text-3xl text-foreground">
                  Connect on Social Media
                </h2>
              </div>
              <p className="text-sm font-headline italic text-muted-foreground">
                Stories, artwork, reels, and updates across every platform.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {socialChannels.map((channel) => (
                <a
                  key={channel.name}
                  href={channel.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`group flex items-center gap-3 p-3 rounded-2xl bg-white/60 border border-rose-pink/15 transition-all shadow-sm hover:shadow-md ${channel.hoverClass}`}
                >
                  <div className="w-9 h-9 rounded-xl bg-rose-pink/10 text-rose-pink flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <channel.icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wider text-foreground truncate">
                      {channel.name}
                    </p>
                    <p className="text-[11px] text-muted-foreground truncate">
                      {channel.handle}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </motion.section>
        </div>

        {/* Newsletter Section */}
        <section className="py-24 relative overflow-hidden">
          <div className="container mx-auto px-6 max-w-5xl">
            <div className="glass-morphism rounded-[4rem] p-12 md:p-24 text-center space-y-12 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
                <Mail className="w-64 h-64" />
              </div>
              
              <div className="space-y-6 relative z-10">
                <h2 className="font-headline text-5xl md:text-7xl">Join the PETALS Garden</h2>
                <p className="text-xl text-muted-foreground font-headline italic">Subscribe for magical updates, new story releases, and behind-the-scenes magic.</p>
              </div>

              <form onSubmit={handleSubscribe} className="flex flex-col md:flex-row gap-4 max-w-2xl mx-auto relative z-10">
                <input 
                  type="email" 
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your magical email..."
                  className="flex-1 h-16 rounded-full bg-white/50 border-rose-pink/20 px-8 text-lg focus:outline-none focus:ring-2 focus:ring-rose-pink/50 transition-all"
                />
                <Button type="submit" size="sm" className="bg-rose-pink text-white rounded-full px-12 h-16 text-xs shadow-xl shadow-rose-pink/20 uppercase tracking-widest font-bold">
                  Subscribe
                </Button>
              </form>
            </div>
          </div>
        </section>

        <Footer />
      </main>
    </div>
  );
}
