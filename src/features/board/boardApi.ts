import { invoke } from "@tauri-apps/api/core";
import type { Column } from "./column";

export function listColumns(projectId: string): Promise<Column[]> {
  return invoke("list_columns", { projectId });
}

export function createColumn(projectId: string, name: string): Promise<Column> {
  return invoke("create_column", { projectId, name });
}

export function renameColumn(id: string, name: string): Promise<void> {
  return invoke("rename_column", { id, name });
}

/** The index counts from 0 without the column itself. */
export function moveColumn(id: string, index: number): Promise<void> {
  return invoke("move_column", { id, index });
}

/** A column with tickets needs another one to move them to. */
export function deleteColumn(
  id: string,
  moveTicketsTo: string | null,
): Promise<void> {
  return invoke("delete_column", { id, moveTicketsTo });
}
