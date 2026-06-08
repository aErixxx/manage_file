import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "aErixx Panel",
  description: "aErixx Management System",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
