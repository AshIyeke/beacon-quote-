import type { Metadata } from "next";
import { Familjen_Grotesk } from "next/font/google";
import "./globals.css";

const familjen = Familjen_Grotesk({
  subsets: ["latin"],
  variable: "--font-familjen",
});

export const metadata: Metadata = {
  title: "Beacon Quotes",
  description: "Quotes from Beacon Originals",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={familjen.variable}>
      <body className="min-h-screen font-sans antialiased">{children}</body>
    </html>
  );
}
