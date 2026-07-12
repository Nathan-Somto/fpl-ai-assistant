import { createOpenAI } from "@ai-sdk/openai";

/** Server-side only. OPENAI_API_KEY is a Convex environment variable
 *  (`npx convex env set OPENAI_API_KEY <key>`), never sent from or read on
 *  the client. This is the whole point of moving off bring-your-own-key —
 *  see doc/ASSISTANT_DESIGN.md §0. */
export function getAssistantModel() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "OPENAI_API_KEY is not set. Run `npx convex env set OPENAI_API_KEY <key>` against your Convex deployment before calling the assistant."
    );
  }
  const provider = createOpenAI({ apiKey });
  return provider("gpt-4o-mini");
}
