const MAX_TITLE_LENGTH = 48;

export function deriveSessionTitle(message: string): string {
  const trimmed = message.trim().replace(/\s+/g, " ");
  if (trimmed.length === 0) return "New conversation";
  if (trimmed.length <= MAX_TITLE_LENGTH) return trimmed;

  const truncated = trimmed.slice(0, MAX_TITLE_LENGTH);
  const lastSpace = truncated.lastIndexOf(" ");
  const cut = lastSpace > 20 ? truncated.slice(0, lastSpace) : truncated;
  return `${cut}…`;
}
