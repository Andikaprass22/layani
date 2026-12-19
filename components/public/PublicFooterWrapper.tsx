"use client";

import { usePathname } from "next/navigation";
import { Footer } from "./Footer";

export function PublicFooterWrapper() {
  const pathname = usePathname();
  if (pathname === "/assistant") {
    return null;
  }
  return <Footer />;
}
