import Link from "next/link";
import { templates } from "@/lib/templates";

// Rendering: static generation. This page rarely changes, so Next.js builds
// it once at deploy time and serves it instantly from the edge.
export const dynamic = "force-static";

const steps = [
  {
    title: "Pick a template",
    detail:
      "Choose meta copy, a blog outline, ad copy, an email or a product description. Each template carries its own expert instruction.",
  },
  {
    title: "Describe the job",
    detail:
      "Add the topic, the main keyword, the audience and the tone. Inline checks stop weak briefs before they cost time.",
  },
  {
    title: "Watch it stream",
    detail:
      "The answer streams in word by word from a server route handler, so long copy feels fast and alive.",
  },
  {
    title: "Review with numbers",
    detail:
      "Word count and reading time sit beside the result, so you can judge length before you publish.",
  },
  {
    title: "Copy and keep history",
    detail:
      "Copy the result in one tap. Every generation is saved in your browser history for reuse and comparison.",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <p className="eyebrow">For marketers, writers and store owners</p>
        <h1>
          Content that ranks, written in minutes, checked like a professional.
        </h1>
        <p className="lead">
          A full stack Next.js app that turns a short brief into search ready
          copy. Prompt templates hold the expertise, a typed chain builds the
          prompt, a provider layer streams the answer, and demo mode keeps the
          live link working with no key and no cost.
        </p>
        <div className="heroActions">
          <Link className="buttonPrimary" href="/studio">
            Try the studio now
          </Link>
          <Link className="buttonGhost" href="/templates">
            Browse the templates
          </Link>
        </div>
        <ul className="heroFacts">
          <li>Five expert prompt templates</li>
          <li>Streaming answers, token style</li>
          <li>History saved in your browser</li>
          <li>Demo mode, clearly labelled</li>
        </ul>
      </section>

      <section className="section" aria-labelledby="how">
        <p className="eyebrow">How it works</p>
        <h2 id="how">Your journey, step by step</h2>
        <ol className="steps">
          {steps.map((step, index) => (
            <li key={step.title}>
              <span className="stepNumber">{index + 1}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="section" aria-labelledby="templates">
        <p className="eyebrow">Prompt templates</p>
        <h2 id="templates">Expert instructions, ready to run</h2>
        <div className="cardGrid">
          {templates.map((template) => (
            <article className="card" key={template.kind}>
              <h3>{template.title}</h3>
              <p>{template.summary}</p>
              <p className="cardNote">{template.bestFor}</p>
              <Link href={`/studio?kind=${template.kind}`}>
                Use this template
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="section split" aria-labelledby="engineering">
        <div>
          <p className="eyebrow">Engineering notes</p>
          <h2 id="engineering">
            Built the way a senior engineer would judge it
          </h2>
          <p>
            Server components by default, client components only where
            interaction needs them. The generation runs in a route handler on
            the server, so API keys never reach the browser. The chain follows
            the runnable pattern popularised by LangChain, with typed steps for
            validation, prompt building, provider calling and output cleaning.
          </p>
          <p>
            Rendering choices are deliberate. This page and the templates page
            are static. The studio shell is static with a client island for the
            form. Generation streams per request. The README carries the full
            rendering map, page by page, with reasons.
          </p>
        </div>
        <div className="panel">
          <h3>What this project proves</h3>
          <ul className="checkList">
            <li>Next.js App Router with TypeScript strict mode</li>
            <li>Streaming route handlers and provider abstraction</li>
            <li>Prompt engineering as reusable product logic</li>
            <li>Honest demo mode with no invented results</li>
            <li>Tests on the chain, templates and demo writer</li>
            <li>Accessibility, inline errors and empty states</li>
          </ul>
        </div>
      </section>
    </>
  );
}
