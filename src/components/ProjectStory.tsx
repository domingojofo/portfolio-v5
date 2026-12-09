import Link from "next/link";
import { projects, type Project } from "@/content/projects";
import { Cover } from "./Cover";
import { SectionNav } from "./SectionNav";

// The case study pattern. Every project modal / page is laid out the same way (after
// robwinters.github.io/portfolio), modelled on Chipp's story:
//
//  1. Intro — the company, years and role in a narrow column on the left; beside it a lead line
//     (serif), a few body paragraphs, and "My role" as a list. Then the cover (or a hero card)
//     running wide.
//  2. Highlights — one to three. Each is the "Highlight" label (drawn with the highlighter) on the
//     left, a lead line and body on the right, then its work running wide.
//  3. Next project — a link on to the next one in the deck.
//
// The section nav at the left edge has Intro + one tick per highlight. Extra `parts` (a section
// with its own label, or work with no text) go after the highlights, for projects that don't fit
// the pattern yet (OAMO).
//
// Copy that isn't final is wrapped in <Tk>: it shows with a dashed orange underline and a "TK"
// tag, so it can't go live unnoticed. Search for `<Tk>` to find what's left to write.
//
// Each project's story is its own component (demos/<project>/<Project>Story.tsx); ProjectView
// picks it. The CSS is .story-page in globals.css.

export type Highlight = {
  id: string;
  /** Its name in the section nav */
  nav: string;
  /** One line on what it was and why it mattered (serif) */
  lead: React.ReactNode;
  body?: React.ReactNode[];
  /** The work, each item running wide */
  work?: React.ReactNode[];
};

export type StoryPart = {
  id: string;
  nav: string;
  /** The label on the left */
  label?: string;
  lead?: React.ReactNode;
  body?: React.ReactNode[];
  work?: React.ReactNode[];
};

/** Placeholder copy: marked on the page until the real words are in */
export function Tk({ children }: { children: React.ReactNode }) {
  return <span className="sp-tk" data-placeholder="">{children}</span>;
}

export function ProjectStory({ project, headingId, lead, body, role, cover, highlights = [], parts = [] }: {
  project: Project;
  headingId?: string;
  lead: React.ReactNode;
  body?: React.ReactNode[];
  /** "My role", as a list */
  role?: React.ReactNode[];
  /** What runs wide under the intro, in place of the project's cover image */
  cover?: React.ReactNode;
  highlights?: Highlight[];
  parts?: StoryPart[];
}) {
  const i = projects.findIndex((p) => p.slug === project.slug);
  const next = projects[(i + 1) % projects.length];
  const introId = `${project.slug}-intro`;
  const sections: StoryPart[] = [...highlights.map((h) => ({ ...h, label: "Highlight" })), ...parts];

  return (
    <article className="story-page" data-project={project.slug}>
      <SectionNav sections={[{ id: introId, label: "Intro" }, ...sections.map((p) => ({ id: p.id, label: p.nav }))]} />

      <section id={introId} className="sp-section">
        <div className="sp-row">
          <div className="sp-meta">
            <h1 id={headingId}>{project.title}</h1>
            {(project.year || project.role) && (
              <p>{project.year && <span>{project.year}</span>} {project.role && <span>{project.role}</span>}</p>
            )}
          </div>
          <div className="sp-text">
            <p className="sp-lead">{lead}</p>
            {body?.map((b, n) => <p key={n} className="sp-body">{b}</p>)}
            {role && role.length > 0 && (
              <div className="sp-role">
                <h3 className="sp-label">My role</h3>
                <p>{role.map((r, n) => <span key={n}>{n > 0 && <b> • </b>}{r}</span>)}</p>
              </div>
            )}
          </div>
        </div>
        <figure className="sp-wide">
          {cover ?? <Cover cover={project.cover} sizes="(max-width: 1023px) 100vw, 1200px" eager />}
        </figure>
      </section>

      {sections.map((p) => (
        <section key={p.id} id={p.id} className="sp-section">
          {(p.label || p.lead || p.body) && (
            <div className="sp-row">
              <h2 className="sp-label sp-meta">
                {p.label === "Highlight" ? <span className="sp-marker">Highlight</span> : (p.label ?? "")}
              </h2>
              <div className="sp-text">
                {p.lead && <p className="sp-lead">{p.lead}</p>}
                {p.body?.map((b, n) => <p key={n} className="sp-body">{b}</p>)}
              </div>
            </div>
          )}
          {p.work?.map((w, n) => <div key={n} className="sp-wide">{w}</div>)}
        </section>
      ))}

      <Link className="sp-next" href={`/design/${next.slug}`} scroll={false}>
        <span className="sp-label">Next project</span>
        <span className="sp-next-title">{next.title} <span aria-hidden="true">→</span></span>
      </Link>
    </article>
  );
}
