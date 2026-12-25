import {
  type Active,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  type Over,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { useState } from "react";
import { moveTicket, type TicketMove } from "../../tickets/moveTicket";
import type { Ticket } from "../../tickets/ticket";
import { findLanding } from "./findLanding";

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
  );

  function landingOn(active: Active, over: Over) {
    const top = active.rect.current.translated?.top ?? 0;
    return findLanding(
      shownTickets,
      String(active.id),
      String(over.id),
      top > over.rect.top + over.rect.height,
    );
  }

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
      const landing = landingOn(active, over);
      const shown = shownTickets.find((ticket) => ticket.id === landing.id);
      if (shown?.columnId !== landing.columnId) setPreview(landing);
    },
    onDragEnd: ({ active, over }: DragEndEvent) => {
      stop();
      const move = over ? landingOn(active, over) : preview;
      if (move && !isAlreadyThere(tickets, move)) onMove(move);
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
