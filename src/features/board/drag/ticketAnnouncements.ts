import type { Active, Announcements, Over } from "@dnd-kit/core";
import type { Ticket } from "../../tickets/ticket";
import type { Column } from "../column";
import { findLandingOn } from "./findLanding";

export const TICKET_INSTRUCTIONS =
  "Press Enter to open the ticket. To move it, press Space to pick it up, " +
  "the arrow keys to move it, then Space to drop it or Escape to cancel.";

/** What a screen reader says as a ticket is moved. */
export function ticketAnnouncements(
  tickets: Ticket[],
  columns: Column[],
  projectKey: string,
): Announcements {
  function nameOf(id: string) {
    const ticket = tickets.find((one) => one.id === id);
    return ticket
      ? `${projectKey}-${ticket.number}, ${ticket.title}`
      : "ticket";
  }

  function placeOf(active: Active, over: Over | null) {
    const { id, columnId, index } = findLandingOn(tickets, active, over);
    const column = columns.find((one) => one.id === columnId);
    const others = tickets.filter(
      (one) => one.columnId === columnId && one.id !== id,
    );
    return `${column?.name}, position ${index + 1} of ${others.length + 1}.`;
  }

  return {
    onDragStart: ({ active }) =>
      `Picked up ${nameOf(String(active.id))}. ${placeOf(active, null)}`,
    onDragOver: ({ active, over }) =>
      `Moving ${nameOf(String(active.id))}. ${placeOf(active, over)}`,
    onDragEnd: ({ active, over }) =>
      `Dropped ${nameOf(String(active.id))}. ${placeOf(active, over)}`,
    onDragCancel: ({ active }) =>
      `Cancelled. ${nameOf(String(active.id))}. It is back where it was.`,
  };
}
