import { validateInput } from "@/lib/chain";
import { providerMode, streamGeneration } from "@/lib/provider";
import { templates } from "@/lib/templates";
import type { GenerateInput } from "@/lib/types";

// Rendering: per request streaming route handler. Generation is always fresh,
// so nothing here is cached. The API key stays on the server.
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function isGenerateInput(value: unknown): value is GenerateInput {
  if (!value || typeof value !== "object") return false;
  const data = value as Record<string, unknown>;
  return (
    templates.some((item) => item.kind === data.kind) &&
    typeof data.topic === "string" &&
    typeof data.keyword === "string" &&
    typeof data.audience === "string" &&
    typeof data.notes === "string" &&
    ["clear", "warm", "bold", "expert"].includes(String(data.tone))
  );
}

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);

  if (!isGenerateInput(body)) {
    return Response.json(
      {
        error:
          "The brief was not in the expected shape. Please check the form and try again.",
      },
      { status: 400 },
    );
  }

  const errors = validateInput(body);
  if (errors.length > 0) {
    return Response.json({ error: errors[0] }, { status: 400 });
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const piece of streamGeneration(body)) {
          controller.enqueue(encoder.encode(piece));
        }
        controller.close();
      } catch {
        controller.enqueue(
          encoder.encode(
            "\n\nSomething went wrong while writing. Please try again in a moment.",
          ),
        );
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "x-provider-mode": providerMode(),
    },
  });
}
