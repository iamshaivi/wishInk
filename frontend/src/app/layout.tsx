import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/components/AuthContext";

export const metadata: Metadata = {
  title: "wishInk — Matcha Meadow Media Wishlist",
  description:
    "Curate your K-Drama, C-Drama, J-Drama, Thai Drama, American shows, Anime, and Manhwa across persistent Chrome-style shelf tabs.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;0,9..144,700;1,9..144,400&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="min-h-screen bg-[#F6F3EB] text-[#2B422E] selection:bg-[#94B963]/35 selection:text-[#2B422E]">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
