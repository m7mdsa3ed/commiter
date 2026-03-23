import OpenAI from "openai";
import { type Config } from "./config.js";
import { buildMessages } from "./prompt.js";
import { log } from "./logger.js";

/**
 * Call the OpenAI-compatible API to generate a commit message.
 */
export async function generateCommitMessage(
  config: Config,
  diff: string,
  recentCommits: string[],
): Promise<string> {
  const client = new OpenAI({
    apiKey: config.apiKey,
    baseURL: config.baseUrl,
  });

  const messages = buildMessages(diff, recentCommits);

  log.info(`AI request sent (model: ${config.model})`);

  let response;
  try {
    response = await client.chat.completions.create({
      model: config.model,
      messages,
      temperature: 0.4,
      max_tokens: 300,
    });
  } catch (err) {
    log.error(`AI API error: ${err instanceof Error ? err.message : err}`);
    throw err;
  }

  const content = response.choices[0]?.message?.content?.trim();
  if (!content) {
    log.error("AI returned an empty response");
    throw new Error("AI returned an empty response.");
  }

  log.info(`AI response received (length: ${content.length})`);
  return content;
}
