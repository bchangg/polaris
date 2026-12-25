import type { TicketMove } from "../../tickets/moveTicket";
import type { Ticket } from "../../tickets/ticket";

/**
 * Where a dragged ticket would land. `overId` is the ticket or column it is over,
 * and `isBelow` says whether it is past that ticket's bottom edge.
 */
export function findLanding(
  tickets: Ticket[],
  id: string,
  overId: string,
  isBelow: boolean,
): TicketMove {
  const over = tickets.find((ticket) => ticket.id === overId);
  const columnId = over?.columnId ?? overId;
  const column = tickets.filter((ticket) => ticket.columnId === columnId);
  const ownIndex = column.findIndex((ticket) => ticket.id === id);

  if (!over) {
    return { id, columnId, index: ownIndex < 0 ? column.length : ownIndex };
  }
  const overIndex = column.indexOf(over);
  // In its own column it takes the other ticket's place, as the preview shows.
  const isAfter = ownIndex < 0 && isBelow;
  return { id, columnId, index: isAfter ? overIndex + 1 : overIndex };
}
