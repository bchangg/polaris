import type { Priority } from "../tickets/priority";
import type { Ticket } from "../tickets/ticket";

export interface TicketFilter {
  text: string;
  /** Tickets need at least one of these. Empty means any. */
  labelIds: string[];
  /** Null means any. */
  priority: Priority | null;
}

export const NO_FILTER: TicketFilter = {
  text: "",
  labelIds: [],
  priority: null,
};

export function isFiltering({ text, labelIds, priority }: TicketFilter) {
  return text.trim() !== "" || labelIds.length > 0 || priority !== null;
}

/** The text can be in the title, the description, or the number, such as `PDA-12`. */
export function matchesFilter(
  ticket: Ticket,
  { text, labelIds, priority }: TicketFilter,
  projectKey: string,
): boolean {
  const searched = text.trim().toLowerCase();
  const number = `${projectKey}-${ticket.number}`;
  return (
    [ticket.title, ticket.description, number].some((part) =>
      part.toLowerCase().includes(searched),
    ) &&
    (labelIds.length === 0 ||
      labelIds.some((id) => ticket.labelIds.includes(id))) &&
    (priority === null || ticket.priority === priority)
  );
}
