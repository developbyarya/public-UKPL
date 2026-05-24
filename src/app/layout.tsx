import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Krona_One, Amiko } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/providers/AuthProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const krona = Krona_One({
  variable: "--font-krona-one",
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
});

const amiko = Amiko({
  variable: "--font-amiko",
  weight: ['400', '600', '700'],
  subsets: ["latin"]
})

export const metadata: Metadata = {
  title: "Veternity",
  description: "Veternity",
  icons: {
    apple: "/favicon_io/apple-touch-icon.png",
    icon: [
      { url: "/favicon_io/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon_io/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    shortcut: "/favicon_io/favicon.ico",
  },
  manifest: "/favicon_io/site.webmanifest",
  themeColor: "#ffffff",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#ffffff",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${krona.variable} ${amiko.variable} antialiased w-full min-h-screen overflow-x-hidden`}
      >
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
