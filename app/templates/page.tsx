import Link from "next/link";
import { templates } from "@/lib/templates";

// Rendering: incremental static regeneration. Template content changes
// sometimes, so the page rebuilds in the background at most once an hour.
export const revalidate = 3600;

export default function TemplatesPage() {
  return (
    <section className="section">
      <p className="eyebrow">Template library</p>
      <h1 className="pageTitle">Every template, with the instruction shown</h1>
      <p className="lead narrow">
        Good output starts with a good instruction. Each template below shows
        the exact guidance the chain sends to the provider, so you can judge the
        thinking before you run it.
      </p>
      <div className="templateList">
        {templates.map((template) => (
          <article className="card wide" key={template.kind}>
            <div>
              <h2>{template.title}</h2>
              <p>{template.summary}</p>
              <p className="cardNote">{template.bestFor}</p>
              <p className="sampleLine">
                Sample brief: {template.sampleTopic}. Keyword:{" "}
                {template.sampleKeyword}. Audience: {template.sampleAudience}.
              </p>
              <Link
                className="buttonPrimary small"
                href={`/studio?kind=${template.kind}`}
              >
                Run this template
              </Link>
            </div>
            <div className="instructionBox">
              <h3>Instruction sent to the model</h3>
              <p>{template.instruction}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
