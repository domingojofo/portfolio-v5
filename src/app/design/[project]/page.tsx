import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AnchoragePage from "@/v5/AnchoragePage";
import ChippPage from "@/v5/ChippPage";
import ElevenLabsPage from "@/v5/ElevenLabsPage";
import OamoPage from "@/v5/OamoPage";

// Case studies in the new template, ported from the jofo.design canvas artboards
const PAGES = {
  anchorage: { title: "Anchorage Digital", Page: AnchoragePage },
  chipp: { title: "Chipp.ai", Page: ChippPage },
  oamo: { title: "Oamo", Page: OamoPage },
  elevenlabs: { title: "ElevenLabs", Page: ElevenLabsPage },
} as const;
type Slug = keyof typeof PAGES;

export default async function ProjectPage({ params }: PageProps<"/design/[project]">) {
  const { project } = await params;
  const entry = PAGES[project as Slug];
  if (!entry) notFound();
  return <entry.Page />;
}

export function generateStaticParams() {
  return Object.keys(PAGES).map((project) => ({ project }));
}

export async function generateMetadata({ params }: PageProps<"/design/[project]">): Promise<Metadata> {
  const { project } = await params;
  return { title: PAGES[project as Slug]?.title };
}
