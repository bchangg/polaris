import { invoke } from "@tauri-apps/api/core";
import type { TicketMove } from "./moveTicket";
import type { Ticket, TicketChanges } from "./ticket";

export function listTickets(projectId: string): Promise<Ticket[]> {
  return invoke("list_tickets", { projectId });
}

export function createTicket(columnId: string, title: string): Promise<Ticket> {
  return invoke("create_ticket", { columnId, title });
}

export function updateTicket(
  id: string,
  changes: TicketChanges,
): Promise<Ticket> {
  return invoke("update_ticket", { id, changes });
}

export function moveTicket({ id, columnId, index }: TicketMove): Promise<void> {
  return invoke("move_ticket", { id, columnId, index });
}

export function deleteTicket(id: string): Promise<void> {
  return invoke("delete_ticket", { id });
}
