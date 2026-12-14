import { getTemplate } from "./templates";
import type { GenerateInput } from "./types";

/**
 * Chain structure
 *
 * This project follows the runnable chain pattern popularised by LangChain:
 * small typed steps, each with one job, composed in order.
 * Step one validates the input. Step two builds the prompt from a template.
 * Step three calls the provider. Step four cleans and checks the output.
 *
 * The chain is dependency free on purpose, so the demo runs anywhere with no
 * key and no cost. Swapping step three for a LangChain model runnable keeps
 * the same input and output shapes.
 */

export interface BuiltPrompt {
  system: string;
  user: string;
}

export function validateInput(input: GenerateInput): string[] {
  const errors: string[] = [];
  if (input.topic.trim().length < 4)
    errors.push("Add a topic with at least four characters.");
  if (input.keyword.trim().length < 2) errors.push("Add the main keyword.");
  if (input.audience.trim().length < 3)
    errors.push("Say who this content is for.");
  if (input.topic.length > 180)
    errors.push("Keep the topic under one hundred and eighty characters.");
  if (input.notes.length > 600)
    errors.push("Keep extra notes under six hundred characters.");
  return errors;
}

export function buildPrompt(input: GenerateInput): BuiltPrompt {
  const template = getTemplate(input.kind);
  const system = [
    "You are a senior copywriter who writes for search and for people at the same time.",
    "Lead with the reader. Clear before clever. Benefits backed by specifics.",
    "Never invent clients, results, prices, testimonials or medical claims.",
    "Write in plain natural language. Use commas and full stops. Avoid dash characters in prose.",
  ].join(" ");

  const user = [
    `Task: ${template.title}.`,
    `Instruction: ${template.instruction}`,
    `Topic: ${input.topic.trim()}.`,
    `Main keyword: ${input.keyword.trim()}.`,
    `Audience: ${input.audience.trim()}.`,
    `Tone: ${input.tone}.`,
    input.notes.trim()
      ? `Extra notes from the user: ${input.notes.trim()}.`
      : "Extra notes: none.",
  ].join("\n");

  return { system, user };
}

export function cleanOutput(text: string): string {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function countWords(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean);
  return text.trim() ? words.length : 0;
}

export function readingTimeMinutes(text: string): number {
  return Math.max(1, Math.round(countWords(text) / 200));
}
