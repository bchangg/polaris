import { invoke } from "@tauri-apps/api/core";
import type { Column } from "./column";

export function listColumns(projectId: string): Promise<Column[]> {
  return invoke("list_columns", { projectId });
}
