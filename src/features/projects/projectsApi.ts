import { invoke } from "@tauri-apps/api/core";
import type { Project } from "./project";

export function listProjects(): Promise<Project[]> {
  return invoke("list_projects");
}

export function createProject(name: string, key: string): Promise<Project> {
  return invoke("create_project", { name, key });
}
