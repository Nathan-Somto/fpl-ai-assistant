import { getPersonaSystemPrompt } from "../assistantPrompt";

describe("getPersonaSystemPrompt", () => {
  it("includes the cautious framing for riskProfile 'conservative'", () => {
    const prompt = getPersonaSystemPrompt("conservative");
    expect(prompt).toContain("cautious");
  });

  it("includes the balanced framing for riskProfile 'balanced'", () => {
    const prompt = getPersonaSystemPrompt("balanced");
    expect(prompt).toContain("balanced");
  });

  it("includes the bold framing for riskProfile 'aggressive'", () => {
    const prompt = getPersonaSystemPrompt("aggressive");
    expect(prompt).toContain("bold");
  });

  it("defaults to the balanced framing when riskProfile is null", () => {
    expect(getPersonaSystemPrompt(null)).toContain("balanced");
  });

  it("defaults to the balanced framing for an unrecognized value", () => {
    expect(getPersonaSystemPrompt("not-a-real-profile")).toContain("balanced");
  });

  it("always includes the no-fabrication instruction regardless of persona", () => {
    for (const rp of ["conservative", "balanced", "aggressive", null] as const) {
      expect(getPersonaSystemPrompt(rp)).toMatch(/never (invent|fabricate)/i);
    }
  });
});
