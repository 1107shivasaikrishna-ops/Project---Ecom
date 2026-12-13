import type { Metadata } from "next";
import { Inter, Playfair_Display, Source_Sans_3 } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Chatbot from "@/components/layout/Chatbot";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

const sourceSans = Source_Sans_3({
  variable: "--font-source-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Srinivasa Computers | Best Laptops, Computers, Cash Counting Machines & Gaming PCs in Nizamabad",
    template: "%s | Srinivasa Computers",
  },
  description: "Buy the best laptops, pc computers, cash counting machines, gaming setups, CCTV cameras, printers & networking equipment in Nizamabad, Telangana. Authorized dealer for HP, Lenovo, ASUS, Acer, Dell. Custom gaming PC builds with RTX 4090. Free delivery & warranty support.",
  metadataBase: new URL("https://srinivasa-computers.com"),
  keywords: [
    // Best products
    "best laptop", "best computer", "best pc", "best gaming PC", "best gaming setup",
    "best cash counting machine", "best currency counter", "best note counting machine",
    "best printer", "best CCTV camera",
    // Buy + product
    "buy laptop online", "buy pc computer", "buy gaming PC", "buy cash counting machine",
    "buy currency counter", "buy CCTV camera", "buy printer online",
    // Location-specific (Nizamabad + Telangana)
    "laptop shop Nizamabad", "computer store Nizamabad", "best laptop Nizamabad",
    "gaming PC Nizamabad", "cash counting machine Nizamabad", "currency counter Nizamabad",
    "CCTV camera Nizamabad", "printer Nizamabad", "computer repair Nizamabad",
    "laptop store Telangana", "computer shop Telangana",
    // Brand-specific
    "HP laptop price", "Lenovo laptop price", "ASUS laptop India", "Acer laptop price",
    "Dell pc price", "HP printer price",
    // Product categories
    "gaming setup India", "custom gaming PC India", "RTX 4090 gaming PC",
    "note counting machine price", "fake note detector", "currency counting machine price India",
    "CCTV installation", "DVR NVR camera system",
    // Store name
    "Srinivasa Computers", "Srinivasa Computers Nizamabad",
  ],
  alternates: {
    canonical: "https://srinivasa-computers.com",
  },
  openGraph: {
    title: "Srinivasa Computers | Best Laptops, Computers & Gaming PCs in Nizamabad",
    description: "Buy the best laptops, pc computers, cash counting machines, gaming setups, CCTV cameras & printers. Authorized HP, Lenovo, ASUS, Dell dealer in Nizamabad.",
    url: "https://srinivasa-computers.com",
    siteName: "Srinivasa Computers",
    images: [
      {
        url: "/images/gaming_hero_bg.png",
        width: 1200,
        height: 630,
        alt: "Srinivasa Computers - Best Laptops, Computers & Gaming PCs in Nizamabad",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Srinivasa Computers | Best Laptops, Computers & Gaming PCs",
    description: "Buy the best laptops, pc computers, cash counting machines, gaming setups, CCTV cameras & printers in Nizamabad, Telangana.",
    images: ["/images/gaming_hero_bg.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

import { CartProvider } from "@/context/CartContext";
import AnalyticsProvider from "@/components/providers/AnalyticsProvider";
import CookieBanner from "@/components/layout/CookieBanner";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable} ${sourceSans.variable} antialiased w-full`}>
      <body
        className="flex flex-col font-sans w-full bg-[#121212] text-white"
        suppressHydrationWarning
      >
        <CartProvider key="cart-provider">
          <div key="main-wrapper" className="relative flex flex-col min-h-screen w-full overflow-x-clip">
            {/* LocalBusiness JSON-LD for Google Search, Maps & Knowledge Panel */}
            <script
              key="json-ld"
              type="application/ld+json"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                  "@context": "https://schema.org",
                  "@type": "ComputerStore",
                  "name": "Srinivasa Computers",
                  "image": "https://srinivasa-computers.com/images/store-front.jpg",
                  "url": "https://srinivasa-computers.com",
                  "telephone": "+91-8500027924",
                  "email": "banswadashivasaikrishna@gmail.com",
                  "description": "Premium laptops, pcs, printers, CCTV cameras, currency counters, and custom gaming PCs in Nizamabad. No. 1 cash handling products dealer in Telangana.",
                  "address": {
                    "@type": "PostalAddress",
                    "streetAddress": "Pragati Nagar",
                    "addressLocality": "Nizamabad",
                    "addressRegion": "Telangana",
                    "postalCode": "503003",
                    "addressCountry": "IN"
                  },
                  "geo": {
                    "@type": "GeoCoordinates",
                    "latitude": 18.6725,
                    "longitude": 78.0940
                  },
                  "openingHoursSpecification": [
                    {
                      "@type": "OpeningHoursSpecification",
                      "dayOfWeek": ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],
                      "opens": "10:00",
                      "closes": "21:00"
                    }
                  ],
                  "priceRange": "₹₹",
                  "sameAs": [],
                  "hasOfferCatalog": {
                    "@type": "OfferCatalog",
                    "name": "Srinivasa Computers Product Catalog",
                    "itemListElement": [
                      { "@type": "OfferCatalog", "name": "Laptops" },
                      { "@type": "OfferCatalog", "name": "PCs" },
                      { "@type": "OfferCatalog", "name": "Printers" },
                      { "@type": "OfferCatalog", "name": "CCTV Cameras" },
                      { "@type": "OfferCatalog", "name": "Currency Counters" },
                      { "@type": "OfferCatalog", "name": "Custom Gaming PCs" },
                      { "@type": "OfferCatalog", "name": "Networking Equipment" }
                    ]
                  }
                })
              }}
            />
            <AnalyticsProvider key="analytics-provider" />
            <Navbar key="navbar" />
            <main key="main-content" className="flex-grow flex flex-col">{children}</main>
            <Footer key="footer" />
            <Chatbot key="chatbot" />
            <CookieBanner key="cookie-banner" />
          </div>
        </CartProvider>
      </body>
    </html>
  );
}
