import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TrackMyProperties — Never miss a landlord certificate again",
  description: "Track rent, mortgages, costs and compliance dates for your UK property portfolio.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
