# AI SEO Content Assistant

A Next.js and TypeScript content assistant that turns a short brief into search ready copy, with expert prompt templates, streaming answers, browser history and a clearly labelled demo mode.

Live demo: https://ai-seo-content-assistant.vercel.app
Code: https://github.com/ibrahimkhalilullah0007/ai-seo-content-assistant
Author: Ibrahim Khalil Ullah, full stack developer and SEO specialist, Cumilla, Bangladesh.

This is a portfolio project built in December 2026. Sample briefs and demo output are labelled as sample wherever they appear. No clients, results or testimonials are claimed.

## Who it is for

Marketers, writers and store owners who need meta copy, blog outlines, ad copy, emails and product descriptions that respect search intent and still read like a person wrote them.

## How it works

1. Pick a template. Choose meta copy, a blog outline, ad copy, an email or a product description. Each template carries its own expert instruction, shown openly on the templates page.
2. Describe the job. Add the topic, the main keyword, the audience and the tone. Inline checks stop weak briefs before they cost time, and a sample brief is filled in so the first run takes seconds.
3. Watch it stream. The answer streams in word by word from a server route handler, with a stop button while it writes.
4. Review with numbers. Word count and reading time sit beside the result, and a badge says plainly whether a live model or demo mode wrote it.
5. Copy and keep history. Copy the result in one tap. Every generation is saved in browser history for comparison and reuse, with a clear history control.

## Features

1. Five prompt templates with visible instructions and sample briefs.
2. Streaming generation through a Next.js route handler.
3. Provider layer with two modes. With a server API key, any OpenAI compatible chat completions endpoint answers live. Without a key, a deterministic demo writer produces clearly labelled sample output, so the live demo always works and never costs anything.
4. Typed chain steps for validation, prompt building, provider calling and output cleaning.
5. Inline form errors, empty states that say what to do next, save confirmations through history, and mobile layouts with one clear main action per screen.
6. Automated tests on templates, chain logic and the demo writer, including a check that ad copy invents no prices or testimonials.

## Architecture

1. `app/page.tsx` is the landing page, a server component with the journey and template cards.
2. `app/templates/page.tsx` lists every template with its full instruction.
3. `app/studio/page.tsx` is a static shell. `components/Studio.tsx` is the client island for the form, streaming reader and history.
4. `app/api/generate/route.ts` validates the brief on the server and streams the answer. API keys stay on the server and never reach the browser.
5. `lib/templates.ts` holds the prompt templates as product logic.
6. `lib/chain.ts` holds the chain steps. The structure follows the runnable chain pattern popularised by LangChain: small typed steps composed in order, validate, build prompt, call provider, clean output. The chain is dependency free on purpose, so the demo runs anywhere. Swapping the provider step for a LangChain model runnable keeps the same input and output shapes.
7. `lib/provider.ts` holds the provider layer, live streaming with a key, demo streaming without one.
8. `tests/chain.test.ts` covers the core logic with Vitest.

## Rendering map

| Page or route            | Method                                                   | Reason                                                                                     |
| ------------------------ | -------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Home `/`                 | Static Site Generation                                   | Content rarely changes, so it builds once and serves instantly                             |
| Templates `/templates`   | Incremental Static Regeneration, revalidate 3600 seconds | Template content changes sometimes, so it refreshes in the background at most once an hour |
| Studio `/studio`         | Static shell with a client island                        | The frame is static, interaction hydrates in the browser where it belongs                  |
| Generate `/api/generate` | Server route handler, streaming, no cache                | Every answer is fresh per request and streams token style                                  |
| Layout and footer        | Server components                                        | Shared chrome with no client JavaScript cost                                               |

Server components are the default. Client components appear only where interaction needs them, which in this project is the studio form and result panel.

## Run it locally

1. Install dependencies with `npm install`.
2. Start the dev server with `npm run dev`, then open the local address it prints.
3. Optional live mode: copy `.env.example` to `.env.local` and set `LLM_API_KEY`, plus `LLM_API_URL` and `LLM_MODEL` if your provider differs. Without a key the app runs in demo mode.
4. Quality checks: `npm run lint`, `npm run typecheck`, `npm test`, `npm run format:check`, `npm run build`.

## Honest notes

1. Demo mode output is written by a built in sample writer, not by a live model, and every result says so.
2. The chain mirrors the LangChain runnable pattern without taking the dependency, so the demo stays free and portable. The provider step is the single place to swap in a LangChain model.
3. History lives in the browser only. No accounts, no tracking, no data leaves the device except the brief you submit for generation.
