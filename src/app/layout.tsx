import type { Metadata } from "next";
import type { ReactNode } from "react";
import { readContent } from "@/lib/store";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await readContent();
  return {
    title: { default: site.metaTitle || site.fullName, template: `%s · ${site.metaTitle || site.fullName}` },
    description: site.metaDescription,
  };
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  );
}
