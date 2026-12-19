import type { Metadata } from "next";
import { Geist, Geist_Mono, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { MotionProvider } from "@/components/providers/motion-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { Agentation } from "agentation";

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-source-serif",
  weight: ["400", "500", "600", "700"],
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LAYANI — Asisten Informasi Layanan Publik Lombok Timur",
  description:
    "Semua Informasi Layanan Publik, Lebih Mudah Dipahami. Asisten informasi layanan publik berbasis AI dan sumber resmi untuk warga Kabupaten Lombok Timur.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={cn(
        "font-sans",
        geistSans.variable,
        geistMono.variable,
        sourceSerif.variable,
      )}
    >
      <body className="antialiased">
        <MotionProvider>
          <TooltipProvider>{children}</TooltipProvider>
          <Toaster position="top-right" />
          {process.env.NODE_ENV === "development" && <Agentation />}
        </MotionProvider>
      </body>
    </html>
  );
}
