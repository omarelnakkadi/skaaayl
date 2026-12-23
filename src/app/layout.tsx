import type { Metadata } from "next";
import { Inter, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: "400",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SKAAAYL — MVPs Are the New Business Plan",
  description:
    "The done-with-you SaaS coach that walks intrapreneurial teams and capital-seeking founders step by step from concept to validated venture.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable} dark scroll-smooth`}
    >
      <body className="bg-[#0B0C10] text-[#F7F7F5] antialiased selection:bg-[#6F00FF]/35 selection:text-[#F7F7F5]">
        {children}
      </body>
    </html>
  );
}
