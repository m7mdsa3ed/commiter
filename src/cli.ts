#!/usr/bin/env node

import { Command } from "commander";
import { loadConfig, saveConfig, maskApiKey } from "./config.js";
import { ensureGitRepo, getStagedDiff, getUnstagedDiff, getRecentCommits, stageAll, commit } from "./git.js";
import { generateCommitMessage } from "./ai.js";
import * as ui from "./ui.js";
import { log } from "./logger.js";

const program = new Command();

program
  .name("commiter")
  .description("AI-powered git commit message generator")
  .version("1.0.0");

// --- config subcommand ---
const configCmd = program
  .command("config")
  .description("Configure API settings");

configCmd
  .option("--api-key <key>", "OpenAI API key")
  .option("--base-url <url>", "API base URL")
  .option("--model <model>", "Model name")
  .option("--show", "Display current configuration")
  .action((opts: { apiKey?: string; baseUrl?: string; model?: string; show?: boolean }) => {
    if (opts.show) {
      const cfg = loadConfig();
      console.log();
      console.log("Current configuration:");
      console.log(`  API Key:  ${cfg.apiKey ? maskApiKey(cfg.apiKey) : "(not set)"}`);
      console.log(`  Base URL: ${cfg.baseUrl}`);
      console.log(`  Model:    ${cfg.model}`);
      console.log();
      return;
    }

    const updates: Record<string, string> = {};
    if (opts.apiKey) updates.apiKey = opts.apiKey;
    if (opts.baseUrl) updates.baseUrl = opts.baseUrl;
    if (opts.model) updates.model = opts.model;

    if (Object.keys(updates).length === 0) {
      ui.warn("No config options provided. Use --api-key, --base-url, --model, or --show.");
      return;
    }

    saveConfig(updates);
    log.info(`Config saved (keys: ${Object.keys(updates).join(", ")})`);
    ui.success("Configuration saved.");
  });

// --- main generate & commit flow ---
async function mainFlow(): Promise<void> {
  log.info("Session start");
  await ensureGitRepo();

  const config = loadConfig();
  log.info(`Config loaded (model: ${config.model}, baseUrl: ${config.baseUrl})`);

  if (!config.apiKey) {
    log.error("API key not configured");
    ui.error("API key not configured. Run: commiter config --api-key <key>");
    process.exit(1);
  }

  // Get diff: prefer staged, fall back to unstaged
  let diff = await getStagedDiff();
  let usedUnstaged = false;

  if (!diff) {
    diff = await getUnstagedDiff();
    usedUnstaged = true;
  }

  if (!diff) {
    log.warn("No changes detected");
    ui.error("No changes detected. Stage some changes or modify files first.");
    process.exit(1);
  }

  log.info(`Diff source: ${usedUnstaged ? "unstaged" : "staged"} (${Buffer.byteLength(diff)} bytes)`);

  if (usedUnstaged) {
    ui.info("No staged changes found — using unstaged changes.");
  }

  const recentCommits = await getRecentCommits(5);

  let message = "";
  let done = false;

  while (!done) {
    const spin = ui.spinner("Generating commit message…");
    try {
      message = await generateCommitMessage(config, diff, recentCommits);
      spin.stop();
    } catch (err) {
      spin.stop();
      log.error(`Failed to generate message: ${err instanceof Error ? err.message : err}`);
      ui.error(`Failed to generate message: ${err instanceof Error ? err.message : err}`);
      process.exit(1);
    }

    ui.showCommitMessage(message);
    const action = await ui.promptAction();

    log.info(`User action: ${action}`);

    switch (action) {
      case "accept":
        done = true;
        break;
      case "edit":
        message = await ui.editMessage(message);
        if (!message) {
          log.info("Edit resulted in empty message — cancelled");
          ui.warn("Empty message — cancelled.");
          process.exit(0);
        }
        done = true;
        break;
      case "regenerate":
        // loop continues, regenerate
        break;
      case "cancel":
        ui.info("Cancelled.");
        process.exit(0);
    }
  }

  // If we used unstaged changes, stage everything before committing
  if (usedUnstaged) {
    ui.info("Staging all changes…");
    await stageAll();
  }

  const hash = await commit(message);
  log.info(`Commit created: ${hash}`);
  ui.success(`Committed: ${hash}`);
}

// Wire the default command to call mainFlow with self-contained error handling
program.action(async () => {
  try {
    await mainFlow();
  } catch (err) {
    log.error(`Unhandled error: ${err instanceof Error ? err.message : String(err)}`);
    ui.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  }
});

program.parseAsync().catch(() => {});
