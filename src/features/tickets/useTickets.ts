import { useEffect, useState } from "react";
import { moveTicket as withMove, type TicketMove } from "./moveTicket";
import { oneAtATime } from "./oneAtATime";
import type { Ticket, TicketChanges } from "./ticket";
import * as api from "./ticketsApi";

/** Loads a project's tickets. Those in the same column are in order, top to bottom. */
export function useTickets(projectId: string) {
  const [savedTickets, setSavedTickets] = useState<Ticket[]>([]);
  // Moves show at once. One that can't be saved is dropped, which puts its ticket back.
  const [unsavedMoves, setUnsavedMoves] = useState<TicketMove[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [moveError, setMoveError] = useState<string | null>(null);
  // Tauri can finish commands in any order, and the order of these changes matters.
  const [save] = useState(oneAtATime);

  useEffect(() => {
    let isCurrent = true;
    api.listTickets(projectId).then(
      (loaded) => isCurrent && setSavedTickets(loaded),
      (reason) => isCurrent && setError(String(reason)),
    );
    return () => {
      isCurrent = false;
    };
  }, [projectId]);

  async function addTicket(columnId: string, title: string) {
    const added = await save(() => api.createTicket(columnId, title));
    setSavedTickets((current) => [...current, added]);
    return added;
  }

  async function saveTicket(id: string, changes: TicketChanges) {
    const saved = await save(() => api.updateTicket(id, changes));
    setSavedTickets((current) =>
      current.map((ticket) => (ticket.id === id ? saved : ticket)),
    );
  }

  async function moveTicket(move: TicketMove) {
    setMoveError(null);
    setUnsavedMoves((current) => [...current, move]);
    try {
      await save(() => api.moveTicket(move));
      setSavedTickets((current) => withMove(current, move));
    } catch (reason) {
      setMoveError(
        `The ticket was put back, because its move wasn't saved. ${reason}`,
      );
    } finally {
      setUnsavedMoves((current) => current.filter((one) => one !== move));
    }
  }

  async function removeTicket(id: string) {
    await save(() => api.deleteTicket(id));
    setSavedTickets((current) => current.filter((ticket) => ticket.id !== id));
  }

  /** Makes a change that also affects tickets, in turn with theirs, and reloads them. */
  function reloadAfter(change: () => Promise<void>) {
    return save(async () => {
      await change();
      await api
        .listTickets(projectId)
        .then(setSavedTickets, (reason) => setError(String(reason)));
    });
  }

  return {
    tickets: unsavedMoves.reduce(withMove, savedTickets),
    error,
    moveError,
    addTicket,
    saveTicket,
    moveTicket,
    removeTicket,
    reloadAfter,
  };
}
