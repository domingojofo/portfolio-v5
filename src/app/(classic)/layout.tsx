import { MenuProvider } from "@/components/CommandMenu";
import { DotGrid } from "@/components/DotGrid";
import { BottomBlur } from "@/components/EdgeBlur";
import { MobileBar } from "@/components/MobileBar";
import { Nav } from "@/components/Nav";
import { Preloader } from "@/components/Preloader";
import { Toolbar } from "@/components/Toolbar";
import { INTRO_KEY } from "@/lib/intro";
import "../globals.css";

// The v4 chrome, kept for the pages the redesign hasn't reached yet (writing, reading, tests).

// Runs before first paint. Mirrors shouldPlayIntro() in Hero.tsx: on "/", once per session,
// motion allowed → mark the intro as playing so the page starts in its pre-intro state.
const introScript = `try{if(location.pathname==="/"&&!sessionStorage.getItem(${JSON.stringify(INTRO_KEY)})&&!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.intro="playing"}catch(e){}`;

// Test preloader: ?loader (or /loader-test) shows it on this load, then replays the hero intro
// behind it. Runs before the intro script so the intro is armed even if it already played.
const loaderScript = `try{if(new URLSearchParams(location.search).has("loader")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.dataset.loader="on";sessionStorage.removeItem(${JSON.stringify(INTRO_KEY)})}}catch(e){}`;

// Until the web fonts have loaded, text with display:block fonts is invisible while images aren't —
// so the project cards would show before the hero headline. html.fonts-loading holds the deck back
// (globals.css) until the fonts are ready, or 3s at most.
const fontsScript = `try{var h=document.documentElement;h.classList.add("fonts-loading");var d=function(){h.classList.remove("fonts-loading")};document.fonts.ready.then(d);setTimeout(d,3000)}catch(e){}`;

// Nav variant being tested. The icon toolbar is the default for now; ?nav=words switches this
// browser back to the word nav, ?nav=toolbar (or /nav-test) to the toolbar. Remembered in
// localStorage; set before first paint so the page never flashes the other nav.
const navVariantScript = `try{var v=new URLSearchParams(location.search).get("nav");if(v){localStorage.setItem("nav-variant",v);history.replaceState(null,"",location.pathname+location.hash)}if((localStorage.getItem("nav-variant")||"toolbar")==="toolbar")document.documentElement.classList.add("nav-toolbar")}catch(e){}`;

export default function ClassicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: loaderScript }} />
      <script dangerouslySetInnerHTML={{ __html: fontsScript }} />
      <script dangerouslySetInnerHTML={{ __html: introScript }} />
      <script dangerouslySetInnerHTML={{ __html: navVariantScript }} />
      <noscript><style>{`.rv-pending .rv-in{transform:none!important}[data-scroll-in]{opacity:1!important;transform:none!important}`}</style></noscript>
      <DotGrid />
      <div className="paper" />
      <MenuProvider>
        {children}
        <Nav />
        <Toolbar />
        <BottomBlur />
        <MobileBar />
      </MenuProvider>
      <Preloader />
    </>
  );
}
