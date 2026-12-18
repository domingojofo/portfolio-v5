"use client";
// "Built with Claude [buddy], coffee [cup], and care [heart]" (Jofo, Dec 18). Pixel icons, CSS-only animations;
// hover or focus (Tab) plays each icon's second animation. Styles in footer-credit.css.
import { useEffect, useRef } from "react";
import "./footer-credit.css";

const MARKUP = "<p class=\"fc-credit\"> Built with Claude<span class=\"fc-ico fc-buddy\" tabindex=\"0\" role=\"img\" aria-label=\"Claude, a little orange pixel buddy\"><svg viewBox=\"0 0 24 24\" shape-rendering=\"crispEdges\" aria-hidden=\"true\"><g class=\"fc-hop\" fill=\"#D97757\"><rect x=\"3\" y=\"5\" width=\"18\" height=\"12.08\"/><rect x=\"0\" y=\"10.95\" width=\"24\" height=\"3.1\"/><rect x=\"4.49\" y=\"17\" width=\"1.51\" height=\"3\"/><rect x=\"7.49\" y=\"17\" width=\"1.51\" height=\"3\"/><rect x=\"15\" y=\"17\" width=\"1.51\" height=\"3\"/><rect x=\"18\" y=\"17\" width=\"1.51\" height=\"3\"/><rect class=\"fc-eye\" x=\"6\" y=\"8.1\" width=\"1.49\" height=\"2.85\"/><rect class=\"fc-eye\" x=\"16.51\" y=\"8.1\" width=\"1.49\" height=\"2.85\"/></g></svg></span>, coffee<span class=\"fc-ico fc-cup\" tabindex=\"0\" role=\"img\" aria-label=\"Coffee cup\"><svg viewBox=\"0 0 12 12\" shape-rendering=\"crispEdges\" aria-hidden=\"true\"><g class=\"fc-steam\"><rect class=\"w1\" x=\"2\" y=\"2\" width=\"1\" height=\"1\"/><rect class=\"w1\" x=\"3\" y=\"1\" width=\"1\" height=\"1\"/><rect class=\"w2\" x=\"5\" y=\"2\" width=\"1\" height=\"1\"/><rect class=\"w2\" x=\"4\" y=\"1\" width=\"1\" height=\"1\"/><rect class=\"w3\" x=\"7\" y=\"2\" width=\"1\" height=\"1\"/><rect class=\"w3\" x=\"8\" y=\"1\" width=\"1\" height=\"1\"/></g><g class=\"fc-fill\"><rect class=\"r1\" x=\"2\" y=\"8\" width=\"6\" height=\"1\"/><rect class=\"r2\" x=\"2\" y=\"7\" width=\"6\" height=\"1\"/><rect class=\"r3\" x=\"2\" y=\"6\" width=\"6\" height=\"1\"/><rect class=\"r4 crema\" x=\"2\" y=\"5\" width=\"6\" height=\"1\"/></g><g class=\"fc-line\"><rect x=\"1\" y=\"4\" width=\"1\" height=\"5\"/><rect x=\"8\" y=\"4\" width=\"1\" height=\"5\"/><rect x=\"2\" y=\"9\" width=\"6\" height=\"1\"/><rect x=\"9\" y=\"5\" width=\"2\" height=\"1\"/><rect x=\"10\" y=\"6\" width=\"1\" height=\"1\"/><rect x=\"9\" y=\"7\" width=\"2\" height=\"1\"/><rect x=\"0\" y=\"10\" width=\"11\" height=\"1\"/></g></svg></span>, and care<span class=\"fc-ico fc-heart\" tabindex=\"0\" role=\"img\" aria-label=\"Pink pixel heart\"><svg viewBox=\"0 0 12 12\" shape-rendering=\"crispEdges\" aria-hidden=\"true\"><g class=\"fc-twirl\"><g fill=\"#D4537E\"><rect x=\"2\" y=\"2\" width=\"3\" height=\"1\"/><rect x=\"7\" y=\"2\" width=\"3\" height=\"1\"/><rect x=\"1\" y=\"3\" width=\"10\" height=\"3\"/><rect x=\"2\" y=\"6\" width=\"8\" height=\"1\"/><rect x=\"3\" y=\"7\" width=\"6\" height=\"1\"/><rect x=\"4\" y=\"8\" width=\"4\" height=\"1\"/><rect x=\"5\" y=\"9\" width=\"2\" height=\"1\"/></g><g class=\"fc-shine\" fill=\"#F6B8CC\"><rect x=\"2\" y=\"3\" width=\"2\" height=\"1\"/><rect x=\"2\" y=\"4\" width=\"1\" height=\"1\"/></g></g><g class=\"fc-spark\" fill=\"#F2A93B\"><rect class=\"s1\" x=\"11\" y=\"1\" width=\"1\" height=\"1\"/><rect class=\"s2\" x=\"0\" y=\"8\" width=\"1\" height=\"1\"/><rect class=\"s3\" x=\"10\" y=\"10\" width=\"1\" height=\"1\"/></g></svg></span></p>";

export default function FooterCredit() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // touch screens have no hover: a tap focuses the icon (plays it), a second tap lets go
    const icons = Array.from(ref.current?.querySelectorAll<HTMLElement>(".fc-ico") ?? []);
    const off = icons.map((el) => {
      const down = (e: PointerEvent) => {
        if (e.pointerType !== "mouse" && document.activeElement === el) { e.preventDefault(); el.blur(); }
      };
      el.addEventListener("pointerdown", down);
      return () => el.removeEventListener("pointerdown", down);
    });
    return () => off.forEach((f) => f());
  }, []);
  return <div ref={ref} className="v5-foot-credit" dangerouslySetInnerHTML={{ __html: MARKUP }} />;
}
