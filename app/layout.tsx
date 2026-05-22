import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "eClanarina",
  description:
    "Platforma za upravljanje športnih klubov – člani, članarine, plačila z UPN QR in komunikacija.",
  icons: {
    icon: "/favicon.ico",
    apple: "/eclanarina_logo_nobg.png",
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
      <body>{children}</body>
    </html>
  );
}
