import { mockIPC } from "@tauri-apps/api/mocks";
import type { Column } from "../src/features/board/column";
import type { Project } from "../src/features/projects/project";

/**
 * Answers the app's commands from memory, in place of Rust. The real rules, such
 * as validation and the starting columns, are tested in `src-tauri`.
 */
export function startFakeBackend(existing: Project[] = []) {
  const projects = [...existing];

  mockIPC((command, args) => {
    const input = args as Record<string, string>;
    switch (command) {
      case "list_projects":
        return [...projects];
      case "create_project": {
        const { name, key } = input;
        const project = { id: `project-${key}`, name, key };
        projects.push(project);
        return project;
      }
      case "list_columns":
        return ["Backlog", "To do", "In progress", "Done"].map(
          (name): Column => ({ id: `${input.projectId}-${name}`, name }),
        );
      default:
        throw new Error(`Unexpected command: ${command}`);
    }
  });
}
