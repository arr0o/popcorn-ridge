import type { Metadata } from "next";
import { Rubik } from "next/font/google";
import "./globals.css";

const rubik = Rubik({ subsets: ["latin"], variable: "--font-rubik" });

export const metadata: Metadata = {
  title: "Popcorn Ridge — Backyard Putting Green",
  description:
    "A personal blog documenting the build and maintenance of a backyard putting green.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${rubik.variable} font-sans antialiased bg-background min-h-screen`}>
        {children}
      </body>
    </html>
  );
}
