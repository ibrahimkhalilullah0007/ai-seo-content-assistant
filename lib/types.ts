export type ContentKind = "meta" | "outline" | "ad" | "email" | "product";

export type Tone = "clear" | "warm" | "bold" | "expert";

export interface GenerateInput {
  kind: ContentKind;
  topic: string;
  keyword: string;
  audience: string;
  tone: Tone;
  notes: string;
}

export interface HistoryItem {
  id: string;
  createdAt: string;
  input: GenerateInput;
  output: string;
  mode: "demo" | "live";
}
