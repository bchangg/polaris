# Project rules

## Code organization

- **Single-purpose files.** Give each file one job. When a file starts doing a second thing, split it.
- **Reuse before creating.** Look for an existing component that fits, or that can be reasonably extended, before making a new one. Single-purpose files are what make this possible.
- **Colocate related files.** Keep a file's supporting files next to it. For example, if we use Storybook, a component's stories sit beside that component's code. The same goes for its tests and styles.
- **One folder per feature.** Separate code by feature, not by file type.

## Folder structure

```
src/                                 frontend (React and TypeScript)
  features/
    projects/                        one folder per feature (example name)
      ProjectCard.tsx
      ProjectCard.test.tsx           unit test, next to its code
      projects.acceptance.test.tsx   acceptance test for this feature
  components/                        components shared across features
    Button/
      Button.tsx
      Button.test.tsx
tests/                               only tests that cross features
src-tauri/                           backend (Rust) and app settings
  src/                               Rust code, with unit tests in the same file
  tests/                             Rust integration tests
```

- Code used by one feature stays in that feature's folder. Move a component to `src/components/` once a second feature needs it.
- Create these folders as they are needed, not in advance.

## Testing

- Lean toward unit tests, plus acceptance criteria tests that check a feature does what was asked for.

## Git workflow

- **Work on a new branch in the main folder.** When only one piece of work is going on, check out a new branch in the project folder itself and work there, so that Brian can see and run it without going to another folder.
- **Use a worktree only for work that runs at the same time as other work.** Create it inside `.claude/worktrees/` in this project, never beside the project folder.
- **Stay inside the project folder.** Don't create, change or delete files anywhere outside it.
- **Keep commits small and modular.** Each commit holds one logical chunk of functionality or one modular code addition, so that rolling it back undoes that chunk and nothing else. If a commit does two unrelated things, split it.
