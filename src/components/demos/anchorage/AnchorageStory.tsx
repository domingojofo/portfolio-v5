import { getProject } from "@/content/projects";
import { ProjectStory, Tk } from "../../ProjectStory";
import { BanksHeroCard } from "../banks/BanksHeroCard";
import { TrustedDestinationsCard } from "../trusted-destinations/TrustedDestinationsCard";
import { VirtualAccountsCard } from "../va-charts/VirtualAccountsCard";

// Anchorage's story, in the same pattern as Chipp's: the intro, then two highlights — Trusted
// Destinations, then Virtual accounts. All the copy is placeholder (<Tk>) until it's written.
export function AnchorageStory({ headingId }: { headingId?: string }) {
  return (
    <ProjectStory
      project={getProject("anchorage")!}
      headingId={headingId}
      lead={<Tk>I lead design for USD banking at Anchorage Digital, the first federally chartered crypto bank.</Tk>}
      body={[
        <Tk key="1">Placeholder: what Anchorage does and who it serves (institutions, banks, funds), and where USD banking fits next to custody and trading.</Tk>,
        <Tk key="2">Placeholder: the problem — moving dollars in and out of a crypto bank was slow and manual — and what I set out to change.</Tk>,
        <Tk key="3">Placeholder: the outcome. Payments and interest launched, earning $1M in the first 3 months.</Tk>,
      ]}
      role={[<Tk key="1">Product strategy</Tk>, <Tk key="2">Product design</Tk>, <Tk key="3">UX research</Tk>, <Tk key="4">Interaction design</Tk>, <Tk key="5">Design system</Tk>]}
      highlights={[
        {
          id: "anchorage-td", nav: "Trusted Destinations",
          lead: <Tk>Trusted Destinations: making it safe to send money out</Tk>,
          body: [<Tk key="1">Placeholder: why fiat destinations are set up on the web dashboard, how the app hands people off to their computer, and what it did for security and support load.</Tk>],
          work: [
            <div key="td" className="project-row">
              <div><TrustedDestinationsCard /></div>
              <div><BanksHeroCard /></div>
            </div>,
          ],
        },
        {
          id: "anchorage-va", nav: "Virtual accounts",
          lead: <Tk>Virtual accounts: a clear view of every dollar</Tk>,
          body: [<Tk key="1">Placeholder: what virtual accounts let clients do, what the balance and activity views had to answer at a glance, and the result.</Tk>],
          work: [<VirtualAccountsCard key="va" />],
        },
      ]}
    />
  );
}
