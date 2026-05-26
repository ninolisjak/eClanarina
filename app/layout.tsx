import type { Metadata } from "next";
import { Instrument_Serif, DM_Sans } from "next/font/google";
import "./globals.css";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://klubis.si"),
  title: {
    default: "klubis.si — Upravljanje športnih klubov",
    template: "%s | klubis.si",
  },
  description:
    "Vodite evidenco članov, pošiljajte UPN QR položnice in avtomatizirajte opomnik za članarino. Programska oprema za upravljanje športnih klubov v slovenščini. Od 19 €/mesec.",
  keywords: [
    "upravljanje kluba", "evidenca članov", "članarine", "UPN QR",
    "športni klub", "klubis", "klubis.si", "management kluba", "opomnilo za članarino",
  ],
  authors: [{ name: "klubis.si", url: "https://klubis.si" }],
  creator: "klubis.si",
  publisher: "klubis.si",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "sl_SI",
    url: "https://klubis.si",
    siteName: "klubis.si",
    title: "klubis.si — Upravljanje športnih klubov",
    description:
      "Vodite evidenco članov, pošiljajte UPN QR položnice in avtomatizirajte opomnik za članarino. V slovenščini, od 19 €/mesec.",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "klubis.si — Upravljanje športnih klubov" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "klubis.si — Upravljanje športnih klubov",
    description:
      "Vodite evidenco članov, pošiljajte UPN QR položnice in avtomatizirajte opomnik za članarino.",
    images: ["/opengraph-image"],
  },
  alternates: {
    canonical: "https://klubis.si",
    languages: { "sl-SI": "https://klubis.si" },
  },
  icons: {
    icon: [{ url: "/klubis_logo2-removebg-preview.png", sizes: "512x512", type: "image/png" }],
    apple: "/klubis_logo2-removebg-preview.png",
  },
};

const themeInitScript = `
(function() {
  try {
    var t = localStorage.getItem('theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (t === 'dark' || (!t && prefersDark)) {
      document.documentElement.classList.add('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="sl" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className={`${dmSans.variable} ${instrumentSerif.variable}`}>{children}</body>
    </html>
  );
}
