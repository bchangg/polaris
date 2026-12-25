import type { ReactNode } from "react";
import "./BoardColumn.css";
import type { Column } from "./column";

interface BoardColumnProps {
  column: Column;
  /** The column's tickets, from top to bottom. */
  children: ReactNode;
  /** Sits below the tickets. */
  footer: ReactNode;
}

export function BoardColumn({ column, children, footer }: BoardColumnProps) {
  return (
    <section className="board-column" aria-label={column.name}>
      <h2>{column.name}</h2>
      <ul>{children}</ul>
      {footer}
    </section>
  );
}
