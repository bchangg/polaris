import type { Project } from "./project";
import "./ProjectSidebar.css";

interface ProjectSidebarProps {
  projects: Project[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
}

export function ProjectSidebar({
  projects,
  selectedId,
  onSelect,
  onNew,
}: ProjectSidebarProps) {
  return (
    <nav className="project-sidebar" aria-label="Projects">
      <h2>Projects</h2>
      <ul>
        {projects.map((project) => (
          <li key={project.id}>
            <button
              type="button"
              aria-current={project.id === selectedId ? "page" : undefined}
              onClick={() => onSelect(project.id)}
            >
              {project.name}
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className="project-sidebar-new" onClick={onNew}>
        New project
      </button>
    </nav>
  );
}
