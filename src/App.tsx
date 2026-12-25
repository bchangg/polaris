import { useState } from "react";
import "./App.css";
import { Board } from "./features/board/Board";
import { NewProjectForm } from "./features/projects/NewProjectForm";
import { ProjectSidebar } from "./features/projects/ProjectSidebar";
import { useProjects } from "./features/projects/useProjects";

function App() {
  const { projects, error, addProject } = useProjects();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  if (error) {
    return (
      <p className="app-error" role="alert">
        {error}
      </p>
    );
  }
  if (!projects) return null;

  const selected =
    projects.find((project) => project.id === selectedId) ?? projects[0];
  const showForm = isCreating || !selected;

  return (
    <div className="app">
      <ProjectSidebar
        projects={projects}
        selectedId={showForm ? null : selected.id}
        onSelect={(id) => {
          setSelectedId(id);
          setIsCreating(false);
        }}
        onNew={() => setIsCreating(true)}
      />
      <main className="app-main">
        {showForm ? (
          <NewProjectForm
            onCreate={async (name, key) => {
              const project = await addProject(name, key);
              setSelectedId(project.id);
              setIsCreating(false);
            }}
            onCancel={selected && (() => setIsCreating(false))}
          />
        ) : (
          <Board key={selected.id} project={selected} />
        )}
      </main>
    </div>
  );
}

export default App;
