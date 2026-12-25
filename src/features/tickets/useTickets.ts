import { useEffect, useState } from "react";
import type { Ticket } from "./ticket";
import { createTicket, listTickets } from "./ticketsApi";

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

  return { tickets, error, addTicket };
}
