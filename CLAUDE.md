# Project rules

## Code organization

- **Single-purpose files.** Give each file one job. When a file starts doing a second thing, split it.
- **Reuse before creating.** Look for an existing component that fits, or that can be reasonably extended, before making a new one. Single-purpose files are what make this possible.
- **Colocate related files.** Keep a file's supporting files next to it. For example, if we use Storybook, a component's stories sit beside that component's code. The same goes for its tests and styles.
- **One folder per feature.** Separate code by feature, not by file type.

## Testing

- Lean toward unit tests, plus acceptance criteria tests that check a feature does what was asked for.

## Git workflow

- **Use a worktree by default.** Unless Brian says to work directly in the current branch, create a git worktree on a new branch and work there, so that separate pieces of work stay separate.
