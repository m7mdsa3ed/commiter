import { appendFileSync, readFileSync, writeFileSync, mkdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";

const LOG_DIR = join(homedir(), ".commiter");
const LOG_FILE = join(LOG_DIR, "commiter.log");
const MAX_LOG_SIZE = 5 * 1024 * 1024; // 5 MB

type Level = "INFO" | "WARN" | "ERROR";

function timestamp(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function ensureDir(): void {
  mkdirSync(LOG_DIR, { recursive: true });
}

function trimIfNeeded(): void {
  try {
    const stats = statSync(LOG_FILE);
    if (stats.size > MAX_LOG_SIZE) {
      const content = readFileSync(LOG_FILE, "utf-8");
      // Keep the last ~60% of the file to leave room for new entries
      const trimmed = content.slice(Math.floor(content.length * 0.4));
      // Start from the next full line
      const firstNewline = trimmed.indexOf("\n");
      writeFileSync(LOG_FILE, firstNewline >= 0 ? trimmed.slice(firstNewline + 1) : trimmed);
    }
  } catch {
    // File doesn't exist yet — nothing to trim
  }
}

function write(level: Level, message: string): void {
  try {
    ensureDir();
    trimIfNeeded();
    appendFileSync(LOG_FILE, `[${timestamp()}] [${level}] ${message}\n`);
  } catch {
    // Logging should never crash the app
  }
}

export const log = {
  info: (message: string) => write("INFO", message),
  warn: (message: string) => write("WARN", message),
  error: (message: string) => write("ERROR", message),
};
