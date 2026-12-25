import type { Priority } from "./priority";

export interface Ticket {
  id: string;
  columnId: string;
  /** Counts up within the project: the 12 in `PDA-12`. */
  number: number;
  title: string;
  description: string;
  priority: Priority;
  labelIds: string[];
}

/** What the ticket form can change, all of it saved together. */
export type TicketChanges = Pick<
  Ticket,
  "title" | "description" | "priority" | "labelIds"
>;
