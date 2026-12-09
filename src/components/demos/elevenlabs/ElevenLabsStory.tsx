import { getProject } from "@/content/projects";
import { ProjectStory, Tk } from "../../ProjectStory";
import { VoiceStudioCard } from "../voice-studio/VoiceStudioCard";

// ElevenLabs' story, in the same pattern as Chipp's: the intro, then one highlight — voice
// discovery. All the copy is placeholder (<Tk>) until it's written.
export function ElevenLabsStory({ headingId }: { headingId?: string }) {
  return (
    <ProjectStory
      project={getProject("elevenlabs")!}
      headingId={headingId}
      lead={<Tk>As a freelance product designer at ElevenLabs, I made it easier to find the right voice.</Tk>}
      body={[
        <Tk key="1">Placeholder: what ElevenLabs is and who uses its voice library.</Tk>,
        <Tk key="2">Placeholder: the problem — people struggled to find a voice that fit — and how the work was scoped.</Tk>,
        <Tk key="3">Placeholder: the outcome. Voice discovery conversion and exploration time both up 15%.</Tk>,
      ]}
      role={[<Tk key="1">Product design</Tk>, <Tk key="2">UX research</Tk>, <Tk key="3">Interaction design</Tk>, <Tk key="4">Prototyping</Tk>]}
      highlights={[
        {
          id: "elevenlabs-voice", nav: "Voice discovery",
          lead: <Tk>Voice discovery: from text to the right voice, faster</Tk>,
          body: [<Tk key="1">Placeholder: how the studio flow works (type a line, generate, play, browse Explore), the key design decisions, and what moved the numbers.</Tk>],
          work: [<VoiceStudioCard key="v" />],
        },
      ]}
    />
  );
}
