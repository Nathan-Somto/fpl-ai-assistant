import { buildModelMessages, type StoredMessage } from "../chatMessages";

describe("buildModelMessages", () => {
  it("returns just the new message when history is empty", () => {
    expect(buildModelMessages([], "hello")).toEqual([{ role: "user", content: "hello" }]);
  });

  it("preserves history order and appends the new message last", () => {
    const history: StoredMessage[] = [
      { role: "user", content: "first" },
      { role: "assistant", content: "reply" },
    ];
    expect(buildModelMessages(history, "second")).toEqual([
      { role: "user", content: "first" },
      { role: "assistant", content: "reply" },
      { role: "user", content: "second" },
    ]);
  });

  it("filters out tool-role messages, since the model API only accepts user/assistant here", () => {
    const history: StoredMessage[] = [
      { role: "user", content: "q" },
      { role: "tool", content: "raw tool output" },
      { role: "assistant", content: "a" },
    ];
    expect(buildModelMessages(history, "next")).toEqual([
      { role: "user", content: "q" },
      { role: "assistant", content: "a" },
      { role: "user", content: "next" },
    ]);
  });
});
