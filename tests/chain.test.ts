import { describe, expect, it } from "vitest";
import {
  buildPrompt,
  cleanOutput,
  countWords,
  validateInput,
} from "@/lib/chain";
import { demoOutput } from "@/lib/provider";
import { getTemplate, templates } from "@/lib/templates";
import type { GenerateInput } from "@/lib/types";

const base: GenerateInput = {
  kind: "meta",
  topic: "Hair care routine for dry hair",
  keyword: "dry hair care routine",
  audience: "Women who buy hair care online",
  tone: "clear",
  notes: "",
};

describe("templates", () => {
  it("offers five templates with sample briefs", () => {
    expect(templates).toHaveLength(5);
    for (const template of templates) {
      expect(template.sampleTopic.length).toBeGreaterThan(4);
      expect(template.instruction.length).toBeGreaterThan(40);
    }
  });

  it("finds a template by kind", () => {
    expect(getTemplate("ad").title).toContain("Ad copy");
  });
});

describe("chain", () => {
  it("accepts a complete brief", () => {
    expect(validateInput(base)).toEqual([]);
  });

  it("flags an empty brief with plain messages", () => {
    const errors = validateInput({
      ...base,
      topic: "",
      keyword: "",
      audience: "",
    });
    expect(errors.length).toBe(3);
  });

  it("builds a prompt with topic, keyword and audience", () => {
    const prompt = buildPrompt(base);
    expect(prompt.user).toContain("dry hair care routine");
    expect(prompt.user).toContain("Women who buy hair care online");
    expect(prompt.system).toContain("Never invent");
  });

  it("counts words and cleans output", () => {
    expect(countWords("one two three")).toBe(3);
    expect(countWords("")).toBe(0);
    expect(cleanOutput("a\r\n\r\n\r\nb")).toBe("a\n\nb");
  });
});

describe("demo writer", () => {
  it("labels every result as demo mode sample output", () => {
    for (const template of templates) {
      const output = demoOutput({ ...base, kind: template.kind });
      expect(output).toContain("Demo mode sample");
      expect(output.toLowerCase()).toContain(base.keyword);
    }
  });

  it("invents no prices or testimonials in ad copy", () => {
    const output = demoOutput({ ...base, kind: "ad" });
    expect(output).not.toMatch(/\$\d/);
    expect(output.toLowerCase()).not.toContain("testimonial");
  });
});
