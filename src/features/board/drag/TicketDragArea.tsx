import { DndContext, DragOverlay } from "@dnd-kit/core";
import type { ReactNode } from "react";
import type { TicketMove } from "../../tickets/moveTicket";
import type { Ticket } from "../../tickets/ticket";
import type { Column } from "../column";
import { detectDropTarget } from "./detectDropTarget";
import {
  TICKET_INSTRUCTIONS,
  ticketAnnouncements,
} from "./ticketAnnouncements";
import { useTicketDrag } from "./useTicketDrag";

interface TicketDragAreaProps {
  tickets: Ticket[];
  columns: Column[];
  projectKey: string;
  onMove: (move: TicketMove) => void;
  /** Draws the copy of the ticket that follows the pointer. */
  renderCard: (ticket: Ticket) => ReactNode;
  /** Draws the columns, given the tickets as they would be if dropped now. */
  children: (tickets: Ticket[]) => ReactNode;
}

export function TicketDragArea({
  tickets,
  columns,
  projectKey,
  onMove,
  renderCard,
  children,
}: TicketDragAreaProps) {
  const { shownTickets, activeTicket, ...drag } = useTicketDrag(
    tickets,
    onMove,
  );

  return (
    <DndContext
      {...drag}
      collisionDetection={detectDropTarget}
      accessibility={{
        announcements: ticketAnnouncements(shownTickets, columns, projectKey),
        screenReaderInstructions: { draggable: TICKET_INSTRUCTIONS },
      }}
    >
      {children(shownTickets)}
      <DragOverlay>
        {activeTicket && <div inert>{renderCard(activeTicket)}</div>}
      </DragOverlay>
    </DndContext>
  );
}
