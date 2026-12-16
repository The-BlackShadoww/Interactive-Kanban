import type { Metadata } from "next";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { THEME_SCRIPT } from "@/theme/theme";
import "./globals.css";

export const metadata: Metadata = {
  title: "Interactive Kanban",
  description: "A Kanban board with filters, keyboard control and a weekly velocity chart.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The script below adds data-theme before React starts, so React must not object to it.
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <NuqsAdapter>{children}</NuqsAdapter>
      </body>
    </html>
  );
}
