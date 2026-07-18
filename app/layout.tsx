import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FlyRank Error — Checkpoint 1",
  description: "Chat interface with real failure handling",
};

// viewport-fit=cover + explicit viewport is required for mobile Safari
// safe-area handling (notch, home indicator, keyboard resize).
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
