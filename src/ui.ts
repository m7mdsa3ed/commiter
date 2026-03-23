import chalk from "chalk";
import ora, { type Ora } from "ora";
import { select, editor } from "@inquirer/prompts";

export function info(msg: string): void {
  console.log(chalk.blue("ℹ"), msg);
}

export function success(msg: string): void {
  console.log(chalk.green("✔"), msg);
}

export function error(msg: string): void {
  console.error(chalk.red("✖"), msg);
}

export function warn(msg: string): void {
  console.log(chalk.yellow("⚠"), msg);
}

export function showCommitMessage(message: string): void {
  console.log();
  console.log(chalk.bold.underline("Generated commit message:"));
  console.log();
  console.log(chalk.cyan(message));
  console.log();
}

export function spinner(text: string): Ora {
  return ora({ text, color: "cyan" }).start();
}

export type UserAction = "accept" | "edit" | "regenerate" | "cancel";

export async function promptAction(): Promise<UserAction> {
  return select<UserAction>({
    message: "What would you like to do?",
    choices: [
      { name: "Accept & commit", value: "accept" },
      { name: "Edit message", value: "edit" },
      { name: "Regenerate", value: "regenerate" },
      { name: "Cancel", value: "cancel" },
    ],
  });
}

export async function editMessage(initial: string): Promise<string> {
  const result = await editor({
    message: "Edit commit message:",
    default: initial,
  });
  return result.trim();
}
