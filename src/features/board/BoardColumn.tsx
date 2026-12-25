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
}

export function BoardColumn({
  column,
  ticketIds,
  children,
  footer,
}: BoardColumnProps) {
  // Lets a ticket be dropped in a column that has none.
  const { setNodeRef } = useDroppable({ id: column.id });

  return (
    <section ref={setNodeRef} className="board-column" aria-label={column.name}>
      <h2>{column.name}</h2>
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
