import "./BoardColumn.css";
import type { Column } from "./column";

export function BoardColumn({ column }: { column: Column }) {
  return (
    <section className="board-column" aria-label={column.name}>
      <h2>{column.name}</h2>
    </section>
  );
}
