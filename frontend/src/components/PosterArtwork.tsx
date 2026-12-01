"use client";

import React, { useEffect, useState } from "react";

interface PosterArtworkProps {
  posterUrl?: string;
  title: string;
  category: string;
  year: number;
  alternateTitle?: string;
  className?: string;
}

export function PosterArtwork({
  posterUrl,
  title,
  category,
  year,
  alternateTitle,
  className = "",
}: PosterArtworkProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [posterUrl]);

  if (posterUrl && posterUrl.trim().length > 0 && !failed) {
    return (
      <div className={`relative overflow-hidden bg-[#EAECE2] ${className}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={posterUrl}
          alt={title}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  let hash = 0;
  for (let i = 0; i < title.length; i++) hash = (hash * 31 + title.charCodeAt(i)) | 0;
  const darkVariant = Math.abs(hash) % 2 === 0;

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden border p-4 select-none ${
        darkVariant
          ? "border-[#243B35] bg-[#243B35] text-[#F6F3EB]"
          : "border-[#243B35]/20 bg-[#EAECE2] text-[#243B35]"
      } ${className}`}
    >
      <div className="relative z-10 flex items-center justify-between text-[10px] tracking-[0.18em] uppercase">
        <span className="font-mono-code text-[#D99B38]">{category}</span>
        <span className="font-mono-code opacity-65">{year}</span>
      </div>
      <div className="relative z-10 my-auto flex items-center justify-center py-4">
        <svg viewBox="0 0 120 120" className="h-20 w-20 opacity-90">
          <circle
            cx="60"
            cy="60"
            r="40"
            fill="none"
            stroke={darkVariant ? "#F6F3EB" : "#243B35"}
            strokeWidth="1.5"
          />
          <circle cx="60" cy="60" r="20" fill="#94B963" fillOpacity="0.35" stroke="#75965C" strokeWidth="1.5" />
        </svg>
      </div>
      <div className="relative z-10 border-t border-[#D99B38] pt-2">
        <p className="font-serif-editorial line-clamp-2 text-lg leading-tight font-bold">
          {title}
        </p>
        {alternateTitle && <p className="mt-1 truncate text-xs opacity-70">{alternateTitle}</p>}
      </div>
    </div>
  );
}
