import type { ContentKind } from "./types";

export interface PromptTemplate {
  kind: ContentKind;
  title: string;
  summary: string;
  bestFor: string;
  sampleTopic: string;
  sampleKeyword: string;
  sampleAudience: string;
  instruction: string;
}

export const templates: PromptTemplate[] = [
  {
    kind: "meta",
    title: "Meta title and description",
    summary:
      "Three search ready title options with matching descriptions and character counts in the result.",
    bestFor:
      "Landing pages and blog posts that need a stronger click rate from search.",
    sampleTopic: "Hair care routine for dry hair in humid weather",
    sampleKeyword: "dry hair care routine",
    sampleAudience: "Women in Bangladesh who buy hair care online",
    instruction:
      "Write three meta title options under sixty characters and one meta description under one hundred and fifty five characters. Put the main keyword near the start. Give one clear reason to click. Avoid clickbait and avoid claims that cannot be proved.",
  },
  {
    kind: "outline",
    title: "Blog outline",
    summary:
      "A search intent led outline with headings, questions to answer and an internal link plan.",
    bestFor:
      "Writers who need structure before drafting, with SEO checks built in.",
    sampleTopic: "How to choose sunscreen for oily skin",
    sampleKeyword: "sunscreen for oily skin",
    sampleAudience: "First time sunscreen buyers",
    instruction:
      "Write a blog outline with one H1, five to seven H2 sections, the question each section answers, and three internal link ideas. Match search intent first. Keep every heading useful on its own.",
  },
  {
    kind: "ad",
    title: "Ad copy set",
    summary:
      "Primary text, headline and call to action options written for paid social testing.",
    bestFor:
      "Meta Ads and Google Ads tests where each variant needs a different angle.",
    sampleTopic: "Gentle shampoo for daily use",
    sampleKeyword: "gentle daily shampoo",
    sampleAudience: "Busy professionals with sensitive scalps",
    instruction:
      "Write three ad variants. Each variant needs primary text under one hundred and twenty five characters, a headline under forty characters, and one call to action. Give each variant a different angle: problem, proof style, and ease of use. Invent no results, no prices and no testimonials.",
  },
  {
    kind: "email",
    title: "Email draft",
    summary:
      "Subject line options and a short email body with one clear next step.",
    bestFor:
      "Welcome emails, offer emails and follow up messages that must stay short.",
    sampleTopic: "Welcome offer for new subscribers",
    sampleKeyword: "welcome offer",
    sampleAudience: "New email subscribers",
    instruction:
      "Write three subject line options under fifty characters and one email body under one hundred and twenty words. Open with the reader benefit. End with one clear call to action. Keep the tone human and plain.",
  },
  {
    kind: "product",
    title: "Product description",
    summary:
      "Benefit led product copy with features, usage notes and a short question section.",
    bestFor:
      "Commerce product pages that need clear copy and search visibility together.",
    sampleTopic: "Lightweight leave in conditioner",
    sampleKeyword: "leave in conditioner",
    sampleAudience: "Online shoppers comparing hair care products",
    instruction:
      "Write a product description with a short opening paragraph, four benefit bullets, simple usage steps, and three common questions with short answers. Use the keyword naturally. Invent no medical claims and no results.",
  },
];

export function getTemplate(kind: ContentKind): PromptTemplate {
  const found = templates.find((item) => item.kind === kind);
  if (!found) throw new Error("Unknown content kind");
  return found;
}
