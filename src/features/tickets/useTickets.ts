import { useEffect, useState } from "react";
import type { Ticket, TicketChanges } from "./ticket";
import {
  createTicket,
  deleteTicket,
  listTickets,
  updateTicket,
} from "./ticketsApi";

/** Loads a project's tickets. Those in the same column are in order, top to bottom. */
export function useTickets(projectId: string) {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isCurrent = true;
    listTickets(projectId).then(
      (loaded) => isCurrent && setTickets(loaded),
      (reason) => isCurrent && setError(String(reason)),
    );
    return () => {
      isCurrent = false;
    };
  }, [projectId]);

  async function addTicket(columnId: string, title: string) {
    const added = await createTicket(columnId, title);
    setTickets((current) => [...current, added]);
  }

  async function saveTicket(id: string, changes: TicketChanges) {
    const saved = await updateTicket(id, changes);
    setTickets((current) =>
      current.map((ticket) => (ticket.id === id ? saved : ticket)),
    );
  }

  async function removeTicket(id: string) {
    await deleteTicket(id);
    setTickets((current) => current.filter((ticket) => ticket.id !== id));
  }

  return { tickets, error, addTicket, saveTicket, removeTicket };
}
