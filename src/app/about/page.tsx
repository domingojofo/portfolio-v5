import type { Metadata } from "next";
import AboutPage from "@/v5/AboutPage";

export const metadata: Metadata = { title: "About" };

// About ("My story"), ported from the "About-Template" artboard on the jofo.design canvas
export default function Page() {
  return <AboutPage />;
}
