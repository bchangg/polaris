import { DndContext, DragOverlay } from "@dnd-kit/core";
import type { ReactNode } from "react";
import type { TicketMove } from "../../tickets/moveTicket";
import type { Ticket } from "../../tickets/ticket";
import { detectDropTarget } from "./detectDropTarget";
import { useTicketDrag } from "./useTicketDrag";

interface TicketDragAreaProps {
  tickets: Ticket[];
  onMove: (move: TicketMove) => void;
  /** Draws the copy of the ticket that follows the pointer. */
  renderCard: (ticket: Ticket) => ReactNode;
  /** Draws the columns, given the tickets as they would be if dropped now. */
  children: (tickets: Ticket[]) => ReactNode;
}

export function TicketDragArea({
  tickets,
  onMove,
  renderCard,
  children,
}: TicketDragAreaProps) {
  const { shownTickets, activeTicket, ...drag } = useTicketDrag(
    tickets,
    onMove,
  );

  return (
    <DndContext {...drag} collisionDetection={detectDropTarget}>
      {children(shownTickets)}
      <DragOverlay>
        {activeTicket && <div inert>{renderCard(activeTicket)}</div>}
      </DragOverlay>
    </DndContext>
  );
}
