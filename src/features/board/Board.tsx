import type { Project } from "../projects/project";
import "./Board.css";
import { BoardColumn } from "./BoardColumn";
import { useColumns } from "./useColumns";

export function Board({ project }: { project: Project }) {
  const { columns, error } = useColumns(project.id);

  return (
    <div className="board">
      <header className="board-header">
        <h1>{project.name}</h1>
        <span>{project.key}</span>
      </header>
      {error && (
        <p className="board-error" role="alert">
          {error}
        </p>
      )}
      <div className="board-columns">
        {columns.map((column) => (
          <BoardColumn key={column.id} column={column} />
        ))}
      </div>
    </div>
  );
}
