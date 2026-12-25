import type { Ticket, TicketChanges } from "./ticket";

/** Whether saving the draft would change the ticket. The order of labels doesn't count. */
export function hasChanges(ticket: Ticket, draft: TicketChanges): boolean {
  return (
    draft.title !== ticket.title ||
    draft.description !== ticket.description ||
    draft.priority !== ticket.priority ||
    draft.labelIds.length !== ticket.labelIds.length ||
    draft.labelIds.some((id) => !ticket.labelIds.includes(id))
  );
}
