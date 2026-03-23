import { simpleGit, type SimpleGit } from "simple-git";

const git: SimpleGit = simpleGit();

/** Throws if the current directory is not inside a git repo */
export async function ensureGitRepo(): Promise<void> {
  const isRepo = await git.checkIsRepo();
  if (!isRepo) {
    throw new Error("Not a git repository. Run this command inside a git repo.");
  }
}

/** Returns staged diff, or empty string if nothing is staged */
export async function getStagedDiff(): Promise<string> {
  return git.diff(["--cached"]);
}

/** Returns unstaged diff (working tree changes), or empty string */
export async function getUnstagedDiff(): Promise<string> {
  return git.diff();
}

/** Returns the last N commit messages (subject lines) */
export async function getRecentCommits(count = 5): Promise<string[]> {
  try {
    const log = await git.log({ maxCount: count, format: { message: "%s" } });
    return log.all.map((entry) => entry.message);
  } catch {
    // New repo with no commits yet
    return [];
  }
}

/** Stage all changes (git add -A) */
export async function stageAll(): Promise<void> {
  await git.add("-A");
}

/** Create a commit with the given message */
export async function commit(message: string): Promise<string> {
  const result = await git.commit(message);
  return result.commit || "committed";
}
