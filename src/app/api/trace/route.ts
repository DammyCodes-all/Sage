import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";

import { db } from "@/lib/db";
import { snippets } from "@/lib/db/schema";
import { getGeminiConfig } from "@/lib/env";
import { displayLanguageName } from "@/lib/languages";
import { getCurrentProfile } from "@/lib/participant";

const traceSchema = z.object({
  snippetId: z.string().min(1),
});

const walkthroughSchema = z.object({
  steps: z
    .array(
      z.object({
        line: z.number().int().min(1),
        code: z.string().max(500),
        what: z.string().min(1).max(800),
      }),
    )
    .min(1)
    .max(30),
});

/**
 * Model-written walkthrough shown for every language. No run decides it,
 * so the panel tells learners to check each step against the code.
 */
export async function POST(request: Request) {
  const profile = await getCurrentProfile();

  if (!profile) {
    return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Expected a JSON request body." },
      { status: 400 },
    );
  }

  const parsed = traceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Expected a snippet." }, { status: 400 });
  }

  const snippet = await db.query.snippets.findFirst({
    where: eq(snippets.id, parsed.data.snippetId),
  });

  if (
    !snippet ||
    (snippet.userId !== profile.id && snippet.source !== "bank")
  ) {
    return NextResponse.json(
      { error: "That code was not found." },
      { status: 404 },
    );
  }

  const lines = snippet.code.split("\n").slice(0, 60);
  const numbered = lines.map((line, i) => `${i + 1}: ${line}`).join("\n");
  const languageName =
    displayLanguageName(
      snippet.language,
      snippet.languageLabel,
      snippet.code,
    ) ?? snippet.language;

  const prompt = [
    "You explain code to an undergraduate learning to read it. Walk through this program line by line in execution order.",
    `Language: ${languageName}.`,
    "Code with line numbers:",
    "```",
    numbered,
    "```",
    "Rules: one step per executed line, max 20 steps. Each step names the line number, quotes the line briefly, and says what happens in one plain sentence. No markdown, no extra advice.",
    'Return JSON only: {"steps": [{"line": 1, "code": "...", "what": "..."}]}',
  ].join("\n");

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const { apiKey, model } = getGeminiConfig();
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              responseMimeType: "application/json",
              temperature: 0.2,
              maxOutputTokens: 3000,
            },
          }),
        },
      );
      if (!response.ok) continue;
      const json = (await response.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
      };
      const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) continue;
      const data: unknown = JSON.parse(text);
      const validated = walkthroughSchema.safeParse(data);
      if (!validated.success) continue;
      return NextResponse.json(
        { steps: validated.data.steps },
        { status: 200 },
      );
    } catch (error) {
      console.error("Trace walkthrough failed", error);
      continue;
    }
  }

  return NextResponse.json(
    { error: "Could not write the walkthrough. Try again." },
    { status: 502 },
  );
}
