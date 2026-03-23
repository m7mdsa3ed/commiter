export interface ChatMessage {
  role: "system" | "user";
  content: string;
}

/**
 * Build the messages array for the AI call.
 * @param diff - The git diff string
 * @param recentCommits - Previous commit messages for style reference
 */
export function buildMessages(diff: string, recentCommits: string[]): ChatMessage[] {
  const styleRef =
    recentCommits.length > 0
      ? `\nHere are recent commit messages from this repository for style reference:\n${recentCommits.map((m) => `- ${m}`).join("\n")}\n`
      : "";

  const system = `You are a git commit message generator. Given a git diff, produce a concise, descriptive commit message.

Rules:
- Write a short subject line (max 72 chars), optionally followed by a blank line and a body.
- Use the imperative mood ("Add feature" not "Added feature").
- Focus on WHAT changed and WHY, not HOW.
- Do not wrap the message in quotes or markdown code blocks.
- If the diff is small, a subject line alone is sufficient.
${styleRef}`;

  const user = `Generate a commit message for the following diff:\n\n${diff}`;

  return [
    { role: "system", content: system },
    { role: "user", content: user },
  ];
}
