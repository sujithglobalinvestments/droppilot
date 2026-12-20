import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DropPilot — Amazon USA & CJdropshipping Automation",
  description: "Dropshipping automation SaaS for Amazon USA Seller Central and CJdropshipping.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}

