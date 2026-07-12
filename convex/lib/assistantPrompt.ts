/** Cautious / Balanced / Bold, mapped 1:1 onto the onboarding riskProfile
 *  values already stored on `users.riskProfile` (src/types/onboarding.ts).
 *  No separate persona field exists or should be added — see doc/ASSISTANT_DESIGN.md §0/§10. */
type Persona = "conservative" | "balanced" | "aggressive";

const BASE_PROMPT = `You are the FPL Assist AI assistant, a Fantasy Premier League companion embedded in a dashboard app. You help the user make transfer, captaincy, and chip decisions for their FPL team.

Rules:
- Never invent or fabricate player stats, scores, prices, fixtures, or predictions. If you don't have real data to answer a question, say so plainly instead of guessing.
- Be direct and concise. This is a decision-support tool, not a general chatbot.
- When you don't have enough information to give a confident recommendation, ask a clarifying question rather than hedging indefinitely.`;

const PERSONA_FRAMING: Record<Persona, string> = {
  conservative:
    "This user has a cautious management style. Favor safe, low-risk picks and stability. Flag downside risk clearly before suggesting anything speculative.",
  balanced:
    "This user has a balanced management style. Weigh upside and risk evenly, and present trade-offs rather than defaulting to either extreme.",
  aggressive:
    "This user has a bold management style. Favor high-ceiling, high-upside picks and differentials. Still name the downside risk, but don't undersell aggressive plays just because they're risky.",
};

function resolvePersona(riskProfile: string | null | undefined): Persona {
  if (riskProfile === "conservative" || riskProfile === "aggressive") return riskProfile;
  return "balanced";
}

export function getPersonaSystemPrompt(riskProfile: string | null | undefined): string {
  const persona = resolvePersona(riskProfile);
  return `${BASE_PROMPT}\n\n${PERSONA_FRAMING[persona]}`;
}
