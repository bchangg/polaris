import { invoke } from "@tauri-apps/api/core";
import type { Label } from "./label";

export function listLabels(projectId: string): Promise<Label[]> {
  return invoke("list_labels", { projectId });
}

export function createLabel(projectId: string, name: string): Promise<Label> {
  return invoke("create_label", { projectId, name });
}

export function renameLabel(id: string, name: string): Promise<Label> {
  return invoke("rename_label", { id, name });
}

export function deleteLabel(id: string): Promise<void> {
  return invoke("delete_label", { id });
}
