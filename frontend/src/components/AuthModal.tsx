"use client";

import React, { useEffect, useState } from "react";
import { Bookmark, X } from "lucide-react";
import { wishApi } from "@/lib/api";
import type { UserAccount } from "@/lib/types";

interface AuthModalProps {
  open: boolean;
  initialMode: "signin" | "signup";
  onClose: () => void;
  onAuthenticated: (user: UserAccount, token: string) => void;
}

export function AuthModal({
  open,
  initialMode,
  onClose,
  onAuthenticated,
}: AuthModalProps) {
  const [mode, setMode] = useState<"signin" | "signup">(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setMode(initialMode);
    setError(null);
  }, [initialMode, open]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res =
        mode === "signup"
          ? await wishApi.signup(name.trim(), email.trim(), password)
          : await wishApi.login(email.trim(), password);
      onAuthenticated(res.user, res.token);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B422E]/45 p-4 backdrop-blur-[2px]">
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-[#2B422E]/20 bg-[#FAF8F5] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#2B422E]/10 bg-[#EAE3D5]/70 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#2B422E] text-[#F6F3EB]">
              <Bookmark className="h-4 w-4 text-[#D99B38]" />
            </div>
            <div>
              <h2 className="font-serif-editorial text-xl font-bold text-[#2B422E]">
                {mode === "signin" ? "Sign In to wishInk" : "Create a wishInk Account"}
              </h2>
              <p className="text-xs text-[#2B422E]/70">
                Keep your open tabs, tab groups &amp; shelf saved
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-[#2B422E] hover:bg-white"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div className="grid grid-cols-2 rounded-full border border-[#2B422E]/15 bg-[#EAE3D5]/60 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setMode("signin");
                setError(null);
              }}
              className={`rounded-full py-2 transition ${
                mode === "signin" ? "bg-[#2B422E] text-[#F6F3EB]" : "text-[#2B422E]/70"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setError(null);
              }}
              className={`rounded-full py-2 transition ${
                mode === "signup" ? "bg-[#2B422E] text-[#F6F3EB]" : "text-[#2B422E]/70"
              }`}
            >
              Sign Up
            </button>
          </div>

          {error && (
            <div className="rounded-xl border border-[#D98A8C] bg-[#D98A8C]/20 px-3 py-2 text-xs font-medium text-[#7A2E31]">
              {error}
            </div>
          )}

          {mode === "signup" && (
            <div>
              <label className="text-xs font-semibold tracking-wider text-[#2B422E] uppercase">
                Name
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Mina Park"
                className="mt-1 w-full rounded-xl border border-[#2B422E]/20 bg-white px-3.5 py-2 text-sm focus:border-[#75965C] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="text-xs font-semibold tracking-wider text-[#2B422E] uppercase">
              Email
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1 w-full rounded-xl border border-[#2B422E]/20 bg-white px-3.5 py-2 text-sm focus:border-[#75965C] focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold tracking-wider text-[#2B422E] uppercase">
              Password
            </label>
            <input
              required
              minLength={4}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 4 characters"
              className="mt-1 w-full rounded-xl border border-[#2B422E]/20 bg-white px-3.5 py-2 text-sm focus:border-[#75965C] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-[#75965C] py-2.5 text-sm font-semibold text-white transition hover:bg-[#2B422E] disabled:opacity-60"
          >
            {submitting
              ? "Saving..."
              : mode === "signin"
                ? "Sign In"
                : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
}
