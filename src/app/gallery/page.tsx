
"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Navbar } from "@/components/Petals/Navbar";
import { Footer } from "@/components/Petals/Footer";
import { FloatingPetals } from "@/components/Petals/FloatingPetals";
import { FinalCTA } from "@/components/Petals/FinalCTA";
import { GalleryPasswordGate } from "@/components/Petals/GalleryPasswordGate";

const ArtGallery = dynamic(
  () => import("@/components/Petals/ArtGallery").then((m) => m.ArtGallery),
  { ssr: false }
);

let inMemoryGalleryToken: string | null = null;

export default function GalleryPage() {
  const [unlocked, setUnlocked] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;
    const token = inMemoryGalleryToken;
    if (!token) {
      setChecking(false);
      return;
    }

    fetch("/api/gallery-auth", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!active) return;
        if (res.ok) {
          setUnlocked(true);
        } else {
          inMemoryGalleryToken = null;
          setUnlocked(false);
        }
      })
      .catch(() => {
        if (!active) return;
        inMemoryGalleryToken = null;
        setUnlocked(false);
      })
      .finally(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleUnlock = (token: string) => {
    inMemoryGalleryToken = token;
    setUnlocked(true);
  };

  return (
    <div className="min-h-screen bg-pearl-white">
      <FloatingPetals />
      <Navbar />
      <main className="relative pt-24">
        {checking ? (
          <div className="py-32 text-center text-rose-pink font-headline italic text-xl">
            Opening the studio doors...
          </div>
        ) : unlocked ? (
          <>
            <ArtGallery />
            <FinalCTA />
          </>
        ) : (
          <GalleryPasswordGate onUnlock={handleUnlock} />
        )}
        <Footer />
      </main>
    </div>
  );
}
