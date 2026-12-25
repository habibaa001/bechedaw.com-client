import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Providers } from "@/components/shell";
import "./globals.css";
export const metadata: Metadata = {
  title: {
    default: "Bechedaw.com | Good things deserve a second life",
    template: "%s | Bechedaw.com",
  },
  description:
    "Buy and sell pre-owned goods across Bangladesh. Discover verified sellers, moderated listings and secure checkout.",
};
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="light">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
