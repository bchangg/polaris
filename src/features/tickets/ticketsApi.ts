import { invoke } from "@tauri-apps/api/core";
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

export function deleteTicket(id: string): Promise<void> {
  return invoke("delete_ticket", { id });
}
