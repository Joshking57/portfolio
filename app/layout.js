import { Bricolage_Grotesque, Instrument_Sans, Noto_Sans_Ethiopic } from "next/font/google";
import { site } from "../data/site";
import { LanguageProvider } from "../components/LanguageProvider";
import Header from "../components/Header";
import LiquidBackground from "../components/LiquidBackground";
import "./globals.css";

const SITE_URL = "https://yosef-editor.vercel.app";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const body = Instrument_Sans({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const ethiopic = Noto_Sans_Ethiopic({ subsets: ["ethiopic"], variable: "--font-ethiopic", display: "swap" });

const description =
  "Portfolio of Yosef Kebede, Hawassa, Ethiopia: video editing, graphic design, mobile apps, websites and social media.";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${site.name} – Video, Design, Apps, Web & Social`,
    template: `%s | ${site.name}`,
  },
  description,
  keywords: [
    "Yosef Kebede",
    "video editing",
    "graphic design",
    "mobile app development",
    "website development",
    "social media",
    "Amharic video",
    "JO TECH",
    "JOMA FILE",
    "Hawassa",
    "Ethiopia",
  ],
  authors: [{ name: site.name, url: SITE_URL }],
  creator: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_US",
    alternateLocale: "am_ET",
    url: SITE_URL,
    siteName: site.name,
    title: `${site.name} – Video, Design, Apps, Web & Social`,
    description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} – Video, Design, Apps, Web & Social`,
    description,
  },
  robots: { index: true, follow: true },
};

export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  url: SITE_URL,
  description: site.intro,
  jobTitle: "Video Editor, Graphic Designer, App & Web Developer, Social Media Creator",
  address: { "@type": "PostalAddress", addressLocality: site.location },
  sameAs: [...site.youtube.map((y) => y.url), site.telegram, site.instagram],
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${display.variable} ${body.variable} ${ethiopic.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark"){t="dark"}document.documentElement.dataset.theme=t||"dark"}catch(e){}})();`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c") }}
        />
      </head>
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <LiquidBackground />
        <LanguageProvider>
          <div className="wrap">
            <Header />
            <main id="main-content">{children}</main>
            <footer>© {new Date().getFullYear()} {site.name}</footer>
          </div>
        </LanguageProvider>
      </body>
    </html>
  );
}
