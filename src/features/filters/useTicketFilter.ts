import { useState } from "react";
import type { Label } from "../labels/label";
import type { Ticket } from "../tickets/ticket";
import { matchesFilter, NO_FILTER, type TicketFilter } from "./ticketFilter";

/** Picks out the tickets to show. The filter lasts only while the board is open. */
export function useTicketFilter(
  tickets: Ticket[],
  labels: Label[],
  projectKey: string,
) {
  const [chosen, setChosen] = useState(NO_FILTER);
  const [lastAddedId, setLastAddedId] = useState<string | null>(null);

  // A label that has been deleted must not go on hiding tickets.
  const filter: TicketFilter = {
    ...chosen,
    labelIds: chosen.labelIds.filter((id) =>
      labels.some((label) => label.id === id),
    ),
  };
  const isVisible = (ticket: Ticket) =>
    matchesFilter(ticket, filter, projectKey);

  return {
    filter,
    setFilter: (changed: TicketFilter) => {
      setChosen(changed);
      setLastAddedId(null);
    },
    visibleTickets: tickets.filter(isVisible),
    /** The ticket that was just added, if the filter hides it. */
    hiddenNewTicket: tickets.find(
      (ticket) => ticket.id === lastAddedId && !isVisible(ticket),
    ),
    noteAdded: (ticket: Ticket) => setLastAddedId(ticket.id),
  };
}
