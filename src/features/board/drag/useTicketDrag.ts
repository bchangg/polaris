import {
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { useState } from "react";
import { moveTicket, type TicketMove } from "../../tickets/moveTicket";
import type { Ticket } from "../../tickets/ticket";
import { findLandingOn } from "./findLanding";
import { ticketKeyboardCoordinates } from "./ticketKeyboardCoordinates";

/** Follows a ticket being dragged, and calls `onMove` if it is dropped somewhere new. */
export function useTicketDrag(
  tickets: Ticket[],
  onMove: (move: TicketMove) => void,
) {
  const [activeId, setActiveId] = useState<string | null>(null);
  // While over another column, the ticket is shown there. dnd-kit itself shows
  // moves within a column.
  const [preview, setPreview] = useState<TicketMove | null>(null);
  const shownTickets = preview ? moveTicket(tickets, preview) : tickets;

  // A few pixels of movement tell a drag from a click.
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: ticketKeyboardCoordinates,
      // Enter is left out of `start` because it opens the ticket.
      keyboardCodes: {
        start: ["Space"],
        cancel: ["Escape"],
        end: ["Space", "Enter", "Tab"],
      },
    }),
  );

  function stop() {
    setActiveId(null);
    setPreview(null);
  }

  return {
    sensors,
    shownTickets,
    activeTicket: tickets.find((ticket) => ticket.id === activeId),
    onDragStart: ({ active }: DragStartEvent) => setActiveId(String(active.id)),
    onDragOver: ({ active, over }: DragOverEvent) => {
      if (!over) return;
      const landing = findLandingOn(shownTickets, active, over);
      const shown = shownTickets.find((ticket) => ticket.id === landing.id);
      if (shown?.columnId !== landing.columnId) setPreview(landing);
    },
    onDragEnd: ({ active, over }: DragEndEvent) => {
      stop();
      const move = findLandingOn(shownTickets, active, over);
      if (!isAlreadyThere(tickets, move)) onMove(move);
    },
    onDragCancel: stop,
  };
}

function isAlreadyThere(
  tickets: Ticket[],
  { id, columnId, index }: TicketMove,
) {
  const column = tickets.filter((ticket) => ticket.columnId === columnId);
  return column[index]?.id === id;
}
