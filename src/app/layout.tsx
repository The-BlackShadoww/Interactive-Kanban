import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { THEME_SCRIPT } from "@/theme/theme";
import "./globals.css";

/** Downloaded when the app is built, and served with it. */
const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });

export const metadata: Metadata = {
  title: "Interactive Kanban",
  description: "A Kanban board with filters, keyboard control and a weekly velocity chart.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The script below adds data-theme before React starts, so React must not object to it.
    <html lang="en" className={geist.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <NuqsAdapter>{children}</NuqsAdapter>
      </body>
    </html>
  );
}
