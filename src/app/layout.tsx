import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Cinzel, Lora, Amiri } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const cinzel = Cinzel({
  variable: "--font-cinzel",
  subsets: ["latin"],
  display: "swap",
});

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin"],
  display: "swap",
});

const amiri = Amiri({
  variable: "--font-amiri",
  weight: ["400", "700"],
  subsets: ["arabic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "IslamicVerify - Authentic Islamic Knowledge Platform",
  description: "Get verified Islamic answers from authenticated sources including Quran and Sahih Hadith. Connect with qualified scholars for personal guidance.",
  keywords: ["Islamic", "Quran", "Hadith", "Islamic Knowledge", "Scholar", "Fatwa", "Islamic Rulings", "Madhab", "Prayer Times", "Ramadan"],
  authors: [{ name: "IslamicVerify Team" }],
  icons: {
    icon: "/logo.svg",
    apple: "/icons/icon-192x192.png",
  },
  manifest: "/manifest.json",
  openGraph: {
    title: "IslamicVerify - Authentic Islamic Knowledge Platform",
    description: "Get verified Islamic answers from authenticated sources including Quran and Sahih Hadith.",
    url: "https://islamicverify.com",
    siteName: "IslamicVerify",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "IslamicVerify - Authentic Islamic Knowledge Platform",
    description: "Get verified Islamic answers from authenticated sources including Quran and Sahih Hadith.",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "IslamicVerify",
  },
};

export const viewport: Viewport = {
  themeColor: "#1B6B3A",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="apple-touch-icon" href="/icons/icon-192x192.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="mobile-web-app-capable" content="yes" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${cinzel.variable} ${lora.variable} ${amiri.variable} antialiased bg-background text-foreground min-h-screen flex flex-col`}
      >
        <Navbar />
        <main className="flex-1 islamic-pattern">
          {children}
        </main>
        <Footer />
        <Toaster />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js').then(
                    function(registration) {
                      console.log('SW registered: ', registration);
                    },
                    function(registrationError) {
                      console.log('SW registration failed: ', registrationError);
                    }
                  );
                });
              }
            `,
          }}
        />
      </body>
    </html>
  );
}
