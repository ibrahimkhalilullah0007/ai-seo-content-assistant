"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { countWords, readingTimeMinutes, validateInput } from "@/lib/chain";
import { getTemplate, templates } from "@/lib/templates";
import type {
  ContentKind,
  GenerateInput,
  HistoryItem,
  Tone,
} from "@/lib/types";

const storageKey = "ai-seo-content-assistant-history";

const tones: Array<{ value: Tone; label: string }> = [
  { value: "clear", label: "Clear and direct" },
  { value: "warm", label: "Warm and friendly" },
  { value: "bold", label: "Bold and confident" },
  { value: "expert", label: "Expert and precise" },
];

function isKind(value: string | null): value is ContentKind {
  return templates.some((item) => item.kind === value);
}

export default function Studio() {
  const params = useSearchParams();
  const startKind: ContentKind = isKind(params.get("kind"))
    ? (params.get("kind") as ContentKind)
    : "meta";
  const start = getTemplate(startKind);

  const [input, setInput] = useState<GenerateInput>({
    kind: startKind,
    topic: start.sampleTopic,
    keyword: start.sampleKeyword,
    audience: start.sampleAudience,
    tone: "clear",
    notes: "",
  });
  const [output, setOutput] = useState("");
  const [mode, setMode] = useState<"demo" | "live" | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) setHistory(JSON.parse(saved) as HistoryItem[]);
    } catch {
      setHistory([]);
    }
  }, []);

  const errors = useMemo(() => validateInput(input), [input]);
  const words = countWords(output);

  function update(patch: Partial<GenerateInput>) {
    setInput((current) => ({ ...current, ...patch }));
    setError("");
  }

  function pickKind(kind: ContentKind) {
    const template = getTemplate(kind);
    setInput((current) => ({
      ...current,
      kind,
      topic: template.sampleTopic,
      keyword: template.sampleKeyword,
      audience: template.sampleAudience,
    }));
    setError("");
  }

  function saveHistory(item: HistoryItem) {
    setHistory((current) => {
      const next = [item, ...current].slice(0, 20);
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Storage can be full or blocked. The result still shows on screen.
      }
      return next;
    });
  }

  async function generate() {
    if (errors.length > 0) {
      setError(errors[0]);
      return;
    }
    setBusy(true);
    setError("");
    setCopied(false);
    setOutput("");
    setMode(null);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
        signal: controller.signal,
      });

      const headerMode = response.headers.get("x-provider-mode");
      const resultMode: "demo" | "live" =
        headerMode === "live" ? "live" : "demo";
      setMode(resultMode);

      if (!response.ok || !response.body) {
        const data = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(data?.error || "Generation failed. Please try again.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let full = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        full += decoder.decode(value, { stream: true });
        setOutput(full);
      }

      saveHistory({
        id: `${Date.now()}`,
        createdAt: new Date().toISOString(),
        input,
        output: full,
        mode: resultMode,
      });
    } catch (caught) {
      if ((caught as Error).name !== "AbortError") {
        setError(
          caught instanceof Error
            ? caught.message
            : "Generation failed. Please try again.",
        );
      }
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }

  async function copyOutput() {
    await navigator.clipboard.writeText(output);
    setCopied(true);
  }

  function restore(item: HistoryItem) {
    setInput(item.input);
    setOutput(item.output);
    setMode(item.mode);
    setError("");
  }

  function clearHistory() {
    setHistory([]);
    window.localStorage.removeItem(storageKey);
  }

  return (
    <div className="studioGrid">
      <section className="panel" aria-labelledby="brief">
        <h2 id="brief">1. Write the brief</h2>
        <div className="kindTabs" role="tablist" aria-label="Content type">
          {templates.map((template) => (
            <button
              key={template.kind}
              type="button"
              role="tab"
              aria-selected={input.kind === template.kind}
              className={
                input.kind === template.kind ? "kindTab active" : "kindTab"
              }
              onClick={() => pickKind(template.kind)}
            >
              {template.title}
            </button>
          ))}
        </div>

        <label className="field">
          <span>Topic</span>
          <input
            value={input.topic}
            onChange={(event) => update({ topic: event.target.value })}
            placeholder="What is this content about"
            aria-invalid={input.topic.trim().length < 4}
          />
          {input.topic.trim().length < 4 ? (
            <small className="fieldError">
              Add a topic with at least four characters.
            </small>
          ) : null}
        </label>

        <div className="fieldRow">
          <label className="field">
            <span>Main keyword</span>
            <input
              value={input.keyword}
              onChange={(event) => update({ keyword: event.target.value })}
              placeholder="The search phrase to target"
              aria-invalid={input.keyword.trim().length < 2}
            />
            {input.keyword.trim().length < 2 ? (
              <small className="fieldError">Add the main keyword.</small>
            ) : null}
          </label>
          <label className="field">
            <span>Tone</span>
            <select
              value={input.tone}
              onChange={(event) => update({ tone: event.target.value as Tone })}
            >
              {tones.map((tone) => (
                <option key={tone.value} value={tone.value}>
                  {tone.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="field">
          <span>Audience</span>
          <input
            value={input.audience}
            onChange={(event) => update({ audience: event.target.value })}
            placeholder="Who should this speak to"
            aria-invalid={input.audience.trim().length < 3}
          />
          {input.audience.trim().length < 3 ? (
            <small className="fieldError">Say who this content is for.</small>
          ) : null}
        </label>

        <label className="field">
          <span>Extra notes, optional</span>
          <textarea
            value={input.notes}
            onChange={(event) => update({ notes: event.target.value })}
            placeholder="Anything the writer must include or avoid"
            rows={3}
          />
        </label>

        {error ? (
          <p className="alert" role="alert">
            {error}
          </p>
        ) : null}

        <div className="actionRow">
          <button
            type="button"
            className="buttonPrimary"
            onClick={generate}
            disabled={busy}
          >
            {busy ? "Writing now" : "Generate content"}
          </button>
          {busy ? (
            <button
              type="button"
              className="buttonGhost"
              onClick={() => abortRef.current?.abort()}
            >
              Stop
            </button>
          ) : null}
        </div>
        <p className="finePrint">
          The sample brief is filled in for you. Change any field, then
          generate. Demo mode runs with no key and labels every result as sample
          output.
        </p>
      </section>

      <section className="panel" aria-labelledby="result">
        <div className="resultHead">
          <h2 id="result">2. Review the result</h2>
          {mode ? (
            <span className={mode === "live" ? "badge live" : "badge demo"}>
              {mode === "live" ? "Live model" : "Demo mode"}
            </span>
          ) : null}
        </div>

        {output ? (
          <>
            <div className="statsRow" aria-live="polite">
              <span>{words} words</span>
              <span>{readingTimeMinutes(output)} minute read</span>
              <span>{busy ? "Streaming" : "Complete"}</span>
            </div>
            <pre className="output" aria-live="polite">
              {output}
              {busy ? <span className="cursor" aria-hidden="true" /> : null}
            </pre>
            <div className="actionRow">
              <button
                type="button"
                className="buttonPrimary small"
                onClick={copyOutput}
                disabled={busy}
              >
                {copied ? "Copied" : "Copy result"}
              </button>
              <button
                type="button"
                className="buttonGhost small"
                onClick={generate}
                disabled={busy}
              >
                Generate again
              </button>
            </div>
          </>
        ) : (
          <div className="emptyState">
            <h3>Nothing generated yet</h3>
            <p>
              Your result will stream into this panel. Start with the sample
              brief on the left, then make it yours.
            </p>
          </div>
        )}

        <div className="historyHead">
          <h3>History in this browser</h3>
          {history.length > 0 ? (
            <button type="button" className="textButton" onClick={clearHistory}>
              Clear history
            </button>
          ) : null}
        </div>
        {history.length === 0 ? (
          <p className="finePrint">
            Generated results will appear here so you can compare versions and
            reuse good copy.
          </p>
        ) : (
          <ul className="historyList">
            {history.map((item) => (
              <li key={item.id}>
                <button type="button" onClick={() => restore(item)}>
                  <strong>{getTemplate(item.input.kind).title}</strong>
                  <span>
                    {item.input.topic} ·{" "}
                    {item.mode === "live" ? "Live model" : "Demo mode"} ·{" "}
                    {new Date(item.createdAt).toLocaleString()}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
