import type { Metadata } from "next";
import { Public_Sans } from "next/font/google";
import localFont from "next/font/local";
import NavLeave from "@/v5/NavLeave";

// Site type is Public Sans, with Gelica for serif accents and nothing else (Jofo, Dec 2026).
// Gelica: Fontspring demo files. Swap for the licensed web font before launch.
const gelica = localFont({
  src: [
    { path: "./fonts/Gelica-ExtraLight.otf", weight: "200", style: "normal" },
    { path: "./fonts/Gelica-ExtraLightItalic.otf", weight: "200", style: "italic" },
    { path: "./fonts/Gelica-Light.otf", weight: "300", style: "normal" },
    { path: "./fonts/Gelica-LightItalic.otf", weight: "300", style: "italic" },
    { path: "./fonts/Gelica-Regular.otf", weight: "400", style: "normal" },
    { path: "./fonts/Gelica-Italic.otf", weight: "400", style: "italic" },
    { path: "./fonts/Gelica-Medium.otf", weight: "500", style: "normal" },
    { path: "./fonts/Gelica-MediumItalic.otf", weight: "500", style: "italic" },
    { path: "./fonts/Gelica-SemiBold.otf", weight: "600", style: "normal" },
    { path: "./fonts/Gelica-SemiBoldItalic.otf", weight: "600", style: "italic" },
    { path: "./fonts/Gelica-Bold.otf", weight: "700", style: "normal" },
    { path: "./fonts/Gelica-BoldItalic.otf", weight: "700", style: "italic" },
    { path: "./fonts/Gelica-Black.otf", weight: "900", style: "normal" },
    { path: "./fonts/Gelica-BlackItalic.otf", weight: "900", style: "italic" },
  ],
  variable: "--font-gelica",
  display: "block",
  // The demo files draw a "DEMO" mark for 4 and most symbols ($ # ( ) + - / & ...): leave those out,
  // so they fall back to a matched serif. Letters, the other digits and basic punctuation stay.
  declarations: [{ prop: "unicode-range", value: "U+0020, U+002C, U+002E, U+0030-0033, U+0035-003B, U+003F, U+0041-005A, U+0061-007A, U+00C0-00FF, U+2013-2014, U+2018-2019, U+201C-201D, U+2026" }],
  adjustFontFallback: "Times New Roman",
});

// Everything that isn't Gelica: text, headlines, UI
const publicSans = Public_Sans({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-public-sans", display: "block" });

export const metadata: Metadata = {
  title: { default: "Jofo — Relentlessly Collaborative", template: "%s — Jofo" },
  description: "Hands-on product design leader specializing in FinTech and AI-driven interfaces.",
};

// The redesign pages (/, /about, /design/*) bring their own styles (src/v5). The older pages
// (writing, reading, the loader and nav tests) keep the v4 chrome in (classic)/layout.tsx.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${gelica.variable} ${publicSans.variable}`} suppressHydrationWarning>
      <body>
        {children}
        {/* the left nav staggers out before a page change */}
        <NavLeave />
      </body>
    </html>
  );
}
