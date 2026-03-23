import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import { log } from "./logger.js";

export interface Config {
  apiKey: string;
  baseUrl: string;
  model: string;
}

export const CONFIG_DIR = join(homedir(), ".commiter");
const CONFIG_FILE = join(CONFIG_DIR, "config.json");

const DEFAULTS: Config = {
  apiKey: "",
  baseUrl: "https://api.openai.com/v1",
  model: "gpt-4o-mini",
};

interface FileConfig {
  apiKey?: string;
  baseUrl?: string;
  model?: string;
}

function readFileConfig(): FileConfig {
  if (!existsSync(CONFIG_FILE)) return {};
  try {
    return JSON.parse(readFileSync(CONFIG_FILE, "utf-8"));
  } catch {
    return {};
  }
}

/** Merge config file → env vars → defaults (file takes highest priority) */
export function loadConfig(): Config {
  const file = readFileConfig();
  return {
    apiKey: file.apiKey || process.env.OPENAI_API_KEY || DEFAULTS.apiKey,
    baseUrl: file.baseUrl || process.env.OPENAI_BASE_URL || DEFAULTS.baseUrl,
    model: file.model || DEFAULTS.model,
  };
}

/** Persist partial config to ~/.commiter/config.json */
export function saveConfig(partial: Partial<Config>): void {
  const existing = readFileConfig();
  const merged = { ...existing, ...partial };
  // Remove empty values so env vars can still serve as fallback
  for (const [k, v] of Object.entries(merged)) {
    if (!v) delete (merged as Record<string, unknown>)[k];
  }
  mkdirSync(CONFIG_DIR, { recursive: true });
  writeFileSync(CONFIG_FILE, JSON.stringify(merged, null, 2) + "\n");
  log.info(`Config file saved (keys: ${Object.keys(merged).join(", ")})`);
}

/** Mask all but the last 4 characters of the API key */
export function maskApiKey(key: string): string {
  if (key.length <= 4) return "****";
  return "*".repeat(key.length - 4) + key.slice(-4);
}
