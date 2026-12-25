import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { ComponentProps } from "react";
import { TicketCard } from "../../tickets/TicketCard";
import "./DraggableTicket.css";

/** A ticket card in a column's list, which can be dragged to another place. */
export function DraggableTicket(props: ComponentProps<typeof TicketCard>) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: props.ticket.id });

  return (
    <li
      ref={setNodeRef}
      className={isDragging ? "draggable-ticket-landing" : undefined}
      style={{ transform: CSS.Translate.toString(transform), transition }}
    >
      <TicketCard
        {...props}
        {...attributes}
        {...listeners}
        ref={setActivatorNodeRef}
      />
    </li>
  );
}
