import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import { site } from "../data/site";
import { LanguageProvider } from "../components/LanguageProvider";
import Header from "../components/Header";
import LiquidBackground from "../components/LiquidBackground";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const body = Instrument_Sans({ subsets: ["latin"], variable: "--font-body", display: "swap" });

export const metadata = {
  title: `${site.name} – Video, Design, Apps, Web & Social`,
  description: `Portfolio of ${site.name}, ${site.location}: video editing, graphic design, mobile apps, websites and social media.`,
};

export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${display.variable} ${body.variable}`}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark"){t="dark"}document.documentElement.dataset.theme=t||"dark"}catch(e){}})();`,
          }}
        />
      </head>
      <body>
        <LiquidBackground />
        <LanguageProvider>
          <div className="wrap">
            <Header />
            <main>{children}</main>
            <footer>© {new Date().getFullYear()} {site.name}</footer>
          </div>
        </LanguageProvider>
      </body>
    </html>
  );
}
