"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Bookmark, Heart, Star } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PosterArtwork } from "@/components/PosterArtwork";
import { useAuth } from "@/components/AuthContext";
import { wishApi } from "@/lib/api";
import type { MediaCard } from "@/lib/types";

export default function LandingPage() {
  const { user, authVersion } = useAuth();
  const [cards, setCards] = useState<MediaCard[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const storageKey = `wishink_workspace_v2:${user?.id || "guest"}`;
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as { cards?: MediaCard[] };
        if (Array.isArray(parsed.cards)) setCards(parsed.cards);
      }
    } catch {
      // ignore localStorage read errors
    }

    wishApi
      .getWorkspace()
      .then((ws) => setCards(ws.cards))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, [user?.id, authVersion]);

  const favoriteCards = cards.filter((c) => Boolean(c.favorite));

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F3EB] text-[#2B422E]">
      <Navbar />

      {/* Open, Breathable Meadow Matcha Green (#94B963) Hero Section */}
      <section className="relative flex min-h-[calc(100vh-61px)] w-full flex-col justify-between overflow-hidden bg-[#94B963] p-6 sm:p-10 md:p-14">
        {/* Subtle Botanical Leaf Shadows along edges */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 600"
          className="pointer-events-none absolute -top-24 -right-24 h-[460px] w-[460px] text-[#2B422E] opacity-[0.13]"
          fill="currentColor"
        >
          <path d="M510 40 C420 90 360 190 385 310 C455 255 515 160 510 40 Z" />
          <path d="M565 165 C460 195 390 280 395 390 C480 355 550 270 565 165 Z" />
          <path d="M390 15 C315 80 285 180 325 280 C385 215 410 115 390 15 Z" />
        </svg>

        <svg
          aria-hidden="true"
          viewBox="0 0 500 500"
          className="pointer-events-none absolute -bottom-24 -left-20 h-[420px] w-[420px] text-[#2B422E] opacity-[0.11]"
          fill="currentColor"
        >
          <path d="M70 460 C165 405 225 305 200 190 C125 245 70 340 70 460 Z" />
          <path d="M180 480 C260 415 305 320 265 215 C200 280 175 375 180 480 Z" />
        </svg>

        {/* Top-Left Corner: Clean wishInk Wordmark */}
        <div className="relative z-10">
          <h1 className="font-serif-editorial text-4xl font-bold tracking-tight text-[#2B422E] sm:text-5xl">
            wishInk
          </h1>
          <p className="mt-1.5 text-sm font-medium text-[#2B422E]/75">
            Matcha Meadow &amp; Warm Cream Media Shelf
          </p>
        </div>

        {/* Generous Empty Center Space */}
        <div className="relative z-10 mx-auto my-auto max-w-xl text-center">
          <p className="font-serif-editorial text-2xl leading-relaxed font-normal text-[#2B422E]/90 sm:text-3xl">
            keep track of your favorite books, movies, and shows in one cozy place
          </p>
        </div>

        {/* Bottom-Right Corner: Single Circular Icon-Only Button (NO text inside) */}
        <div className="relative z-10 flex justify-end">
          <Link
            href="/wishlist"
            aria-label="Open My Wishlist"
            title="Open Wishlist (/wishlist)"
            className="flex h-15 w-15 items-center justify-center rounded-full border-2 border-[#2B422E] bg-[#FAF8F5] text-[#2B422E] shadow-[4px_4px_0px_#2B422E] transition hover:-translate-y-0.5 hover:bg-[#D99B38] hover:text-white"
          >
            <Bookmark className="h-6 w-6 stroke-[2]" />
          </Link>
        </div>
      </section>

      {/* All-Time Favorites Shelf Section (#favorites) */}
      <section id="favorites" className="mx-auto w-full max-w-7xl px-6 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-block rounded-full bg-[#EAE3D5] px-3 py-1 text-xs font-semibold text-[#75965C]">
              All-Time Favorites
            </span>
            <h2 className="font-serif-editorial mt-2 text-3xl font-bold text-[#2B422E]">
              Your All-Time Favorites
            </h2>
          </div>
          <Link
            href="/wishlist"
            className="inline-flex items-center gap-2 rounded-full bg-[#75965C] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#2B422E]"
          >
            Open Full Shelf
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {!loaded && favoriteCards.length === 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-72 animate-pulse rounded-3xl bg-[#EAE3D5]" />
            ))}
          </div>
        ) : favoriteCards.length === 0 ? (
          <div className="mt-8 flex flex-col items-center justify-center rounded-3xl border border-[#2B422E]/10 bg-[#FAF8F5] p-12 text-center shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#D98A8C]/20 text-[#D98A8C]">
              <Heart className="h-6 w-6" />
            </div>
            <p className="font-serif-editorial mt-4 max-w-lg text-lg font-medium text-[#2B422E]">
              No all-time favorites pinned yet — open your shelf and tap Favorited on the titles
              you love most.
            </p>
            <Link
              href="/wishlist"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#75965C] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#2B422E]"
            >
              Open My Shelf
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {favoriteCards.map((card) => (
              <Link
                key={card.id}
                href={`/wishlist?cardId=${encodeURIComponent(card.id)}`}
                className="group overflow-hidden rounded-3xl border border-[#2B422E]/10 bg-[#FAF8F5] shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="relative h-56 w-full">
                  <PosterArtwork
                    posterUrl={card.posterUrl}
                    title={card.title}
                    category={card.category}
                    year={card.year}
                    alternateTitle={card.alternateTitles[0]}
                    className="h-full w-full"
                  />
                  {/* Gold bookmark ribbon peeking out bottom edge */}
                  <div
                    className="absolute right-4 -bottom-2.5 h-6 w-4 rounded-b-sm bg-[#D99B38] shadow-sm"
                    style={{
                      clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 75%, 0 100%)",
                    }}
                  />
                </div>
                <div className="p-4 pt-5">
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className="text-[#75965C]">{card.category}</span>
                    <span className="inline-flex items-center gap-1 text-[#D99B38]">
                      <Star className="h-3 w-3 fill-[#D99B38]" />
                      {card.rating.toFixed(1)}
                    </span>
                  </div>
                  <h3 className="font-serif-editorial mt-1 line-clamp-1 text-lg font-bold text-[#2B422E]">
                    {card.title}
                  </h3>
                  <p className="mt-0.5 truncate text-xs text-[#2B422E]/65">
                    {card.alternateTitles.join(" · ")}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <Footer />
    </div>
  );
}
