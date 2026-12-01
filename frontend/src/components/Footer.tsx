"use client";

import React from "react";
import Link from "next/link";

const CATEGORIES = [
  "K-Drama",
  "C-Drama",
  "J-Drama",
  "Thai Drama",
  "American",
  "Anime",
  "Manhwa",
];

export function Footer() {
  return (
    <footer className="border-t border-[#2B422E] bg-[#2B422E] text-[#F6F3EB]">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 py-12 md:grid-cols-12">
        {/* Column 1: wishInk Brand Description */}
        <div className="md:col-span-5">
          <Link href="/" aria-label="wishInk Home" className="inline-flex items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/wishink-logo.png"
              alt="wishInk"
              className="h-11 w-11 rounded-xl object-contain shadow-sm"
            />
          </Link>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-[#F6F3EB]/80">
            A calm Matcha Meadow &amp; Warm Cream media shelf for tracking dramas, anime, and
            manhwa across persistent browser-style tabs and curated category pages.
          </p>
        </div>

        {/* Column 2: Quick Links */}
        <div className="md:col-span-3">
          <h3 className="text-xs font-bold tracking-widest text-[#D99B38] uppercase">
            Quick Links
          </h3>
          <ul className="mt-3 space-y-2 text-sm text-[#F6F3EB]/85">
            <li>
              <Link href="/" className="transition hover:text-[#D99B38]">
                Home
              </Link>
            </li>
            <li>
              <Link href="/wishlist" className="transition hover:text-[#D99B38]">
                Wishlist
              </Link>
            </li>
            <li>
              <Link href="/#favorites" className="transition hover:text-[#D99B38]">
                Fav
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 3: Categories */}
        <div className="md:col-span-4">
          <h3 className="text-xs font-bold tracking-widest text-[#D99B38] uppercase">
            Categories
          </h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat}
                href={`/wishlist?tab=${encodeURIComponent(cat)}`}
                className="rounded-full border border-[#F6F3EB]/20 bg-[#F6F3EB]/10 px-3 py-1 text-xs font-medium text-[#F6F3EB] transition hover:bg-[#75965C]"
              >
                {cat}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-[#F6F3EB]/15 px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between text-xs text-[#F6F3EB]/70">
          <span>© 2026 wishInk</span>
          <span>Matcha Meadow &amp; Warm Cream Shelf</span>
        </div>
      </div>
    </footer>
  );
}
