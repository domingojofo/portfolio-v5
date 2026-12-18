import type { Project } from "@/content/projects";
import { AnchorageStory } from "./demos/anchorage/AnchorageStory";
import { ChippStory } from "./demos/chipp/ChippStory";
import { ElevenLabsStory } from "./demos/elevenlabs/ElevenLabsStory";
import { OamoGallery } from "./demos/oamo/OamoGallery";
import { ProjectStory } from "./ProjectStory";

// Project content — shared by the modal and the full /design/[slug] page. Every project uses the
// same case study pattern (ProjectStory: intro, role, highlights). Each story is its own component.
const stories: Record<string, (props: { headingId?: string }) => React.ReactNode> = {
  anchorage: AnchorageStory,
  chipp: ChippStory,
  elevenlabs: ElevenLabsStory,
};

const plain = (s: string) => s.replace(/\*\*/g, "");

export function ProjectView({ project, headingId }: { project: Project; headingId?: string }) {
  const Story = stories[project.slug];
  if (Story) return <Story headingId={headingId} />;

  // Not written yet (OAMO, hidden): the summary as the lead, and its work
  const base = { project, headingId, lead: plain(project.summary) };
  if (project.slug === "oamo") {
    return <ProjectStory {...base} parts={[{ id: "oamo-product", nav: "Product", label: "Product", work: [<OamoGallery key="g" />] }]} />;
  }
  return <ProjectStory {...base} />;
}
