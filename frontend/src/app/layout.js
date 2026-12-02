import { DM_Sans } from "next/font/google";
import { ThemeProvider } from "@/components/common/ThemeProvider";
import "./globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://garcity.com"),
  title: {
    default: "GarCity | Gujarat's Premier Verified Real Estate Platform",
    template: "%s | GarCity",
  },
  description:
    "Find verified luxury villas, residential apartments, and commercial projects across Ahmedabad, Gandhinagar, Surat, and Vadodara with GujRERA certified compliance and zero brokerage options.",
  keywords: [
    "Gujarat Real Estate",
    "Ahmedabad Properties",
    "Gandhinagar Luxury Villas",
    "Flats for Sale in Ahmedabad",
    "GujRERA Verified Projects",
    "Zero Brokerage Flats Gujarat",
    "GarCity Real Estate",
  ],
  authors: [{ name: "GarCity Real Estate Network" }],
  creator: "GarCity",
  publisher: "GarCity Platform Inc.",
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
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://garcity.com",
    title: "GarCity | Gujarat's Premier Verified Real Estate Platform",
    description:
      "Explore verified villas, apartments, and commercial spaces across Ahmedabad, Gandhinagar, Surat, and Vadodara.",
    siteName: "GarCity",
    images: [
      {
        url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
        width: 1200,
        height: 630,
        alt: "GarCity Luxury Gujarat Properties",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "GarCity | Gujarat Verified Real Estate Marketplace",
    description:
      "Find verified properties across Ahmedabad, Gandhinagar, Surat, and Vadodara with zero brokerage options.",
    images: [
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
    ],
  },
};

export const viewport = {
  themeColor: "#4F46E5",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="canonical" href="https://garcity.com" />
      </head>
      <body className={`${dmSans.variable} ${dmSans.className} min-h-full flex flex-col font-sans antialiased selection:bg-[#4F46E5] selection:text-white`}>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
