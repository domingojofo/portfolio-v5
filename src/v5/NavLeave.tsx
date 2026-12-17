"use client";
// Load-out (Jofo, Dec 17): following a left-nav link to another page, the nav items stagger out first (linear, like
// all nav motion), then the page changes. Works on every v5 page without touching the generated pages: it listens
// for clicks on links inside nav[aria-label="Site"], and for a "v5:leave" event (the home page's About item, which
// is a button, sends one; see tools/canvas-port/calloused.py).
import { useEffect } from "react";
import { useRouter } from "next/navigation";

const DUR = 240; // ms per item
const GAP = 45; // ms between items

export default function NavLeave() {
  const router = useRouter();
  useEffect(() => {
    let busy = false;
    const leave = (href: string) => {
      if (busy) return;
      const go = () => router.push(href);
      const nav = document.querySelector<HTMLElement>('nav[aria-label="Site"]');
      const items = nav
        ? Array.from(nav.querySelectorAll<HTMLElement>(".hp-top")).filter((n) => n.getClientRects().length && n.offsetHeight > 0)
        : [];
      if (!items.length || matchMedia("(prefers-reduced-motion: reduce)").matches) return go();
      busy = true;
      items.forEach((n, i) =>
        n.animate([{ opacity: 1, transform: "translateX(0)" }, { opacity: 0, transform: "translateX(-8px)" }], { duration: DUR, delay: i * GAP, easing: "linear", fill: "forwards" }),
      );
      setTimeout(() => {
        busy = false;
        go();
      }, DUR + (items.length - 1) * GAP);
    };
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || !a.closest('nav[aria-label="Site"]') || a.target === "_blank") return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      e.preventDefault();
      e.stopPropagation();
      leave(url.pathname + url.search + url.hash);
    };
    const onLeave = (e: Event) => leave((e as CustomEvent<string>).detail);
    document.addEventListener("click", onClick, true);
    window.addEventListener("v5:leave", onLeave);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("v5:leave", onLeave);
    };
  }, [router]);
  return null;
}
