"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { useAuth } from "./AuthContext";

export function Navbar({ activeSection }: { activeSection?: "home" | "wishlist" | "favorites" }) {
  const pathname = usePathname();
  const { user, openAuthModal, logout } = useAuth();
  const [scrollSection, setScrollSection] = useState<"home" | "favorites">("home");

  useEffect(() => {
    if (pathname !== "/") return;
    const updateFromScroll = () => {
      const el = document.getElementById("favorites");
      if (!el) {
        setScrollSection("home");
        return;
      }
      const rect = el.getBoundingClientRect();
      setScrollSection(rect.top <= 180 ? "favorites" : "home");
    };
    updateFromScroll();
    window.addEventListener("scroll", updateFromScroll, { passive: true });
    window.addEventListener("hashchange", updateFromScroll);
    return () => {
      window.removeEventListener("scroll", updateFromScroll);
      window.removeEventListener("hashchange", updateFromScroll);
    };
  }, [pathname]);

  const current =
    activeSection ||
    (pathname === "/wishlist" ? "wishlist" : scrollSection);

  return (
    <header className="sticky top-0 z-40 border-b border-[#D8D0BE]/80 bg-[#F2ECE0]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-3.5 sm:px-10">
        {/* Left: Cream-shade W emblem badge + crisp serif wishInk wordmark */}
        <Link
          href="/"
          onClick={() => setScrollSection("home")}
          aria-label="wishInk Home"
          className="flex items-center gap-2.5"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#263A26]/12 bg-[#EAE3D5] p-2 shadow-xs">
            <svg
              viewBox="0 0 100 100"
              aria-hidden="true"
              className="h-full w-full"
              fill="#7A9F2D"
            >
              <path d="M22 6 C35 5 41 18 43 34 C45 45 48 48 50 48 C53 48 56 44 58 32 C61 16 66 7 78 8 C91 9 97 24 95 48 C93 74 85 93 72 95 C63 96 58 84 54 78 C51 74 49 74 46 78 C41 84 35 94 26 93 C13 92 6 72 5 48 C4 24 10 7 22 6 Z" />
            </svg>
          </div>
          <span className="font-serif-editorial text-xl font-bold tracking-tight text-[#263A26]">
            wishInk
          </span>
        </Link>

        {/* Center: Direct section links (Home, Wishlist, Fav) with active pill highlight */}
        <nav className="flex items-center gap-1 rounded-full border border-[#D4CCBA] bg-[#EAE3D5] p-1">
          <Link
            href="/"
            onClick={() => setScrollSection("home")}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors duration-150 ${
              current === "home"
                ? "bg-[#263A26] text-[#F2ECE0] shadow-sm"
                : "text-[#263A26]/80 hover:bg-[#DFD7C4] hover:text-[#263A26]"
            }`}
          >
            Home
          </Link>
          <Link
            href="/wishlist"
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors duration-150 ${
              current === "wishlist"
                ? "bg-[#263A26] text-[#F2ECE0] shadow-sm"
                : "text-[#263A26]/80 hover:bg-[#DFD7C4] hover:text-[#263A26]"
            }`}
          >
            Wishlist
          </Link>
          <Link
            href="/#favorites"
            onClick={() => setScrollSection("favorites")}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors duration-150 ${
              current === "favorites"
                ? "bg-[#263A26] text-[#F2ECE0] shadow-sm"
                : "text-[#263A26]/80 hover:bg-[#DFD7C4] hover:text-[#263A26]"
            }`}
          >
            Fav
          </Link>
        </nav>

        {/* Right: Sign In and Sign Up buttons (or profile badge + Sign Out) */}
        <div className="flex items-center gap-2">
          {user ? (
            <>
              <div className="flex items-center gap-2 rounded-full border border-[#D4CCBA] bg-[#EAE3D5] py-1 pr-3 pl-1.5">
                <span
                  style={{ backgroundColor: user.avatarColor || "#748E54" }}
                  className="flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-[#F2ECE0] uppercase"
                >
                  {user.name.slice(0, 1)}
                </span>
                <span className="hidden text-xs font-semibold text-[#263A26] sm:inline">
                  {user.name}
                </span>
              </div>
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1 rounded-full border border-[#D4CCBA] bg-[#EAE3D5] px-3 py-1.5 text-xs font-semibold text-[#263A26] transition-colors duration-150 hover:bg-[#D98A8C]/30"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => openAuthModal("signin")}
                className="rounded-full border border-[#D4CCBA] bg-[#EAE3D5] px-4 py-1.5 text-xs font-semibold text-[#263A26] transition-colors duration-150 hover:bg-[#DFD7C4]"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => openAuthModal("signup")}
                className="rounded-full bg-[#748E54] px-4 py-1.5 text-xs font-semibold text-[#F2ECE0] transition-colors duration-150 hover:bg-[#263A26]"
              >
                Sign Up
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
