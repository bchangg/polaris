import { useEffect, useState } from "react";
import type { Project } from "./project";
import { createProject, listProjects } from "./projectsApi";

/** Loads the projects. `projects` is null until they arrive. */
export function useProjects() {
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listProjects().then(setProjects, (reason) => setError(String(reason)));
  }, []);

  async function addProject(name: string, key: string): Promise<Project> {
    const project = await createProject(name, key);
    // Reload rather than append, so that Rust stays in charge of the order.
    setProjects(await listProjects());
    return project;
  }

  return { projects, error, addProject };
}
