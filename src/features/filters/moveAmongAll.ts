import type { TicketMove } from "../tickets/moveTicket";
import type { Ticket } from "../tickets/ticket";

/**
 * Turns a move whose place was counted among the visible tickets into the same
 * move counted among all of them. The ticket lands just before the visible ticket
 * below it, or else just after the last visible one.
 */
export function moveAmongAll(
  tickets: Ticket[],
  visibleTickets: Ticket[],
  { id, columnId, index }: TicketMove,
): TicketMove {
  const isOther = (ticket: Ticket) =>
    ticket.columnId === columnId && ticket.id !== id;
  const others = tickets.filter(isOther).map((ticket) => ticket.id);
  const visible = visibleTickets.filter(isOther).map((ticket) => ticket.id);

  if (visible.length === 0) return { id, columnId, index: others.length };
  if (index < visible.length) {
    return { id, columnId, index: others.indexOf(visible[index]) };
  }
  const last = visible[visible.length - 1];
  return { id, columnId, index: others.indexOf(last) + 1 };
}
