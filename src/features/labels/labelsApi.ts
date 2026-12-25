import { invoke } from "@tauri-apps/api/core";
import type { Label } from "./label";

export function listLabels(projectId: string): Promise<Label[]> {
  return invoke("list_labels", { projectId });
}

export function createLabel(projectId: string, name: string): Promise<Label> {
  return invoke("create_label", { projectId, name });
}
