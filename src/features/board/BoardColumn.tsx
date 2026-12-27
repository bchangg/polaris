import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import type { ReactNode } from "react";
import "./BoardColumn.css";
import type { Column } from "./column";

interface BoardColumnProps {
  column: Column;
  /** The IDs of the column's tickets, from top to bottom. */
  ticketIds: string[];
  /** The tickets themselves, in the same order. */
  children: ReactNode;
  /** Sits below the tickets. */
  footer: ReactNode;
  onEdit: () => void;
}

export function BoardColumn({
  column,
  ticketIds,
  children,
  footer,
  onEdit,
}: BoardColumnProps) {
  // Lets a ticket be dropped in a column that has none.
  const { setNodeRef } = useDroppable({ id: column.id });

  return (
    <section ref={setNodeRef} className="board-column" aria-label={column.name}>
      <header className="board-column-header">
        <h2>{column.name}</h2>
        <button
          type="button"
          aria-label={`Edit column ${column.name}`}
          onClick={onEdit}
        >
          Edit
        </button>
      </header>
      <SortableContext
        id={column.id}
        items={ticketIds}
        strategy={verticalListSortingStrategy}
      >
        <ul>{children}</ul>
      </SortableContext>
      {footer}
    </section>
  );
}
