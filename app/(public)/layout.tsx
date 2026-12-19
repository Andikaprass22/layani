import { Navbar } from "@/components/public/Navbar";
import { PublicFooterWrapper } from "@/components/public/PublicFooterWrapper";

export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen w-full flex-col bg-background overflow-x-clip">
      <Navbar />
      <main className="flex-1 w-full">{children}</main>
      <PublicFooterWrapper />
    </div>
  );
}
