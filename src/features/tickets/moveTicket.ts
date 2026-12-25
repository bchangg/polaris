import type { Ticket } from "./ticket";

/** A new place for a ticket. */
export interface TicketMove {
  id: string;
  columnId: string;
  /** Its place in the column, from 0, counted without the ticket itself. */
  index: number;
}

/** Returns the tickets with one of them moved. A place past the end means the bottom. */
export function moveTicket(
  tickets: Ticket[],
  { id, columnId, index }: TicketMove,
): Ticket[] {
  const ticket = tickets.find((one) => one.id === id);
  if (!ticket) return tickets;

  const others = tickets.filter((one) => one !== ticket);
  const next = others.filter((one) => one.columnId === columnId)[index];
  const at = next ? others.indexOf(next) : others.length;
  return [...others.slice(0, at), { ...ticket, columnId }, ...others.slice(at)];
}
