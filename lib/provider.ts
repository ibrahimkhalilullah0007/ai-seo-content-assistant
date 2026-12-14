import { buildPrompt, cleanOutput } from "./chain";
import { getTemplate } from "./templates";
import type { GenerateInput } from "./types";

/**
 * Provider layer
 *
 * With LLM_API_KEY set on the server, requests go to an OpenAI compatible
 * chat completions endpoint and the answer streams back token by token.
 * Without a key, a deterministic demo writer produces clearly labelled
 * sample output, so the live demo always works and never costs anything.
 * Keys live only in server environment variables, never in code or browser.
 */

export function providerMode(): "demo" | "live" {
  return process.env.LLM_API_KEY ? "live" : "demo";
}

function titleCase(text: string): string {
  return text
    .trim()
    .replace(/\s+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function demoOutput(input: GenerateInput): string {
  const template = getTemplate(input.kind);
  const topic = input.topic.trim();
  const keyword = input.keyword.trim().toLowerCase();
  const audience = input.audience.trim();
  const heading = titleCase(keyword);

  const note =
    "Demo mode sample. This text was written by the built in demo writer, not by a live model. Add an API key on the server to generate with a real model.";

  switch (input.kind) {
    case "meta":
      return [
        note,
        "",
        "Title options",
        `1. ${heading}: A Simple Guide That Works`,
        `2. ${heading} Explained for ${titleCase(audience)}`,
        `3. How to Start With ${heading} Today`,
        "",
        "Meta description",
        `Learn ${keyword} step by step, with clear advice for ${audience}. See what matters, what to skip, and how to start with confidence today.`,
        "",
        "Why this works",
        `The keyword sits near the start, the promise is specific, and the reader knows exactly who the page helps. Topic used: ${topic}.`,
      ].join("\n");
    case "outline":
      return [
        note,
        "",
        `H1: ${titleCase(topic)}`,
        "",
        `H2: What ${keyword} means in plain words`,
        "Answer the basic question first, so new readers stay with you.",
        "",
        "H2: The mistakes most people make",
        "Name three common mistakes and the simple fix for each one.",
        "",
        "H2: A step by step routine that fits real life",
        "Give numbered steps with time and effort for each step.",
        "",
        "H2: How to choose the right option for you",
        `Write this section for ${audience}, with clear decision points.`,
        "",
        "H2: Common questions",
        "Answer four real questions in short paragraphs for search visibility.",
        "",
        "Internal link ideas",
        "1. Link to your main category page. 2. Link to a related guide. 3. Link to the product or service page that completes the journey.",
      ].join("\n");
    case "ad":
      return [
        note,
        "",
        "Variant one, the problem angle",
        `Primary text: Tired of guessing about ${keyword}? Start with a simple routine made for ${audience}.`,
        `Headline: ${heading} Made Simple`,
        "Call to action: Learn more",
        "",
        "Variant two, the ease angle",
        `Primary text: ${titleCase(topic)}, explained in minutes, with steps you can follow today.`,
        "Headline: Start in Minutes",
        "Call to action: See how it works",
        "",
        "Variant three, the guidance angle",
        `Primary text: Clear guidance on ${keyword}, written by specialists, with no hype and no pressure.`,
        "Headline: Get Clear Guidance",
        "Call to action: Read the guide",
      ].join("\n");
    case "email":
      return [
        note,
        "",
        "Subject line options",
        `1. Welcome in. Start with ${keyword}`,
        `2. Your simple guide to ${keyword}`,
        "3. One small step for a better result",
        "",
        "Email body",
        `Hello, and welcome. You asked for clear help with ${keyword}, so here is the simple place to start.`,
        "",
        `This short guide on ${topic} shows what matters first, what you can skip, and the one step to take today. It was written for ${audience}, in plain words.`,
        "",
        "Read the guide now, and reply to this email if you want help choosing your next step.",
      ].join("\n");
    case "product":
      return [
        note,
        "",
        `${titleCase(topic)} gives you a simple way to care for your routine without adding extra steps. It suits ${audience} who want clear results from honest, everyday use.`,
        "",
        "Why people choose it",
        `1. Built around ${keyword}, so the benefit is clear from the first use.`,
        "2. Light texture that fits morning and evening routines.",
        "3. Simple instructions on the pack and on this page.",
        "4. Honest guidance on who it suits and who should choose another option.",
        "",
        "How to use",
        "Apply a small amount, follow the steps on the pack, and give the routine two weeks before you judge the result.",
        "",
        "Common questions",
        `Is this right for ${audience}? Yes, it was written and tested with that routine in mind.`,
        "How long does one pack last? With daily use, most people finish a pack in about one month. This is sample guidance, check the real pack for exact details.",
      ].join("\n");
    default:
      return `${note}\n\n${template.title} for ${topic}.`;
  }
}

async function* streamLive(input: GenerateInput): AsyncGenerator<string> {
  const prompt = buildPrompt(input);
  const url =
    process.env.LLM_API_URL || "https://api.openai.com/v1/chat/completions";
  const model = process.env.LLM_MODEL || "gpt-4o-mini";

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.LLM_API_KEY}`,
    },
    body: JSON.stringify({
      model,
      stream: true,
      messages: [
        { role: "system", content: prompt.system },
        { role: "user", content: prompt.user },
      ],
    }),
  });

  if (!response.ok || !response.body) {
    throw new Error("The model provider could not complete this request.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:")) continue;
      const data = trimmed.slice(5).trim();
      if (data === "[DONE]") return;
      try {
        const parsed = JSON.parse(data) as {
          choices?: Array<{ delta?: { content?: string } }>;
        };
        const piece = parsed.choices?.[0]?.delta?.content;
        if (piece) yield piece;
      } catch {
        // Partial lines are handled by the buffer on the next read.
      }
    }
  }
}

async function* streamDemo(input: GenerateInput): AsyncGenerator<string> {
  const text = cleanOutput(demoOutput(input));
  const words = text.split(/(?<=\s)/);
  for (const word of words) {
    yield word;
    await new Promise((resolve) => setTimeout(resolve, 12));
  }
}

export function streamGeneration(input: GenerateInput): AsyncGenerator<string> {
  return providerMode() === "live" ? streamLive(input) : streamDemo(input);
}
