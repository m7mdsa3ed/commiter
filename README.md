# Commiter

`commiter` is a small CLI that generates Git commit messages from your diff using an OpenAI-compatible API, then lets you accept, edit, or regenerate before it creates the commit.

## Features

- Generates commit messages from staged changes
- Falls back to unstaged changes when nothing is staged
- Stages all changes automatically before commit when using unstaged diff
- Uses recent repository commit subjects as style reference
- Supports OpenAI-compatible base URLs and custom models
- Stores local config in `~/.commiter/config.json`

## Requirements

- Node.js 20+ recommended
- Git installed
- An OpenAI API key or a compatible API endpoint

## Install

Clone the repository and install dependencies:

```bash
npm install
```

Build the CLI:

```bash
npm run build
```

To use it as a local command while developing:

```bash
npm link
```

After linking, the `commiter` command will be available in your shell.

## Configuration

Set your API key:

```bash
commiter config --api-key YOUR_OPENAI_API_KEY
```

Optional settings:

```bash
commiter config --base-url https://api.openai.com/v1
commiter config --model gpt-4o-mini
```

Show the active configuration:

```bash
commiter config --show
```

Configuration is stored at:

```text
~/.commiter/config.json
```

Current config keys:

- `apiKey`: API key used for requests
- `baseUrl`: OpenAI-compatible API base URL
- `model`: model name used for generation

Environment variables:

- `OPENAI_API_KEY` is used when `apiKey` is not saved in the config file
- `OPENAI_BASE_URL` is used when `baseUrl` is not saved in the config file

The config file has priority over environment variables.

## Usage

Run `commiter` inside a Git repository:

```bash
commiter
```

Flow:

1. Checks that the current directory is a Git repository.
2. Uses the staged diff if available.
3. Falls back to unstaged changes if nothing is staged.
4. Generates a commit message from the diff and recent commit history.
5. Lets you `Accept & commit`, `Edit message`, `Regenerate`, or `Cancel`.
6. Creates the Git commit.

If unstaged changes were used, `commiter` stages everything with `git add -A` before committing.

## Example

```bash
git add src/cli.ts
commiter
```

If you do not stage anything first, `commiter` will read your working tree diff and stage changes automatically after you accept the generated message.

## Logging

Runtime logs are written to:

```text
~/.commiter/commiter.log
```

## Development

Install dependencies and rebuild after source changes:

```bash
npm install
npm run build
```

The CLI entrypoint is [src/cli.ts](/var/www/commiter/src/cli.ts), and the generated executable points to `dist/cli.js`.

## License

MIT
