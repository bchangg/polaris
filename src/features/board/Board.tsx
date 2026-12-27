import { useState } from "react";
import { useLabels } from "../labels/useLabels";
import type { Project } from "../projects/project";
import { TicketDialog } from "../tickets/TicketDialog";
import { useTickets } from "../tickets/useTickets";
import "./Board.css";
import { BoardColumns } from "./BoardColumns";
import { useColumns } from "./useColumns";

export function Board({ project }: { project: Project }) {
  const { columns, error: columnsError } = useColumns(project.id);
  const { labels, error: labelsError, addLabel } = useLabels(project.id);
  const {
    tickets,
    error: ticketsError,
    moveError,
    addTicket,
    saveTicket,
    moveTicket,
    removeTicket,
  } = useTickets(project.id);
  const [openTicketId, setOpenTicketId] = useState<string | null>(null);
  const openTicket = tickets.find((ticket) => ticket.id === openTicketId);
  const error = columnsError ?? labelsError ?? ticketsError ?? moveError;

  return (
    <div className="board">
      <header className="board-header">
        <h1>{project.name}</h1>
        <span>{project.key}</span>
      </header>
      {error && (
        <p className="board-error" role="alert">
          {error}
        </p>
      )}
      <BoardColumns
        columns={columns}
        tickets={tickets}
        labels={labels}
        projectKey={project.key}
        onAddTicket={addTicket}
        onOpenTicket={setOpenTicketId}
        onMoveTicket={moveTicket}
      />
      {openTicket && (
        <TicketDialog
          key={openTicket.id}
          ticket={openTicket}
          projectKey={project.key}
          labels={labels}
          onCreateLabel={addLabel}
          onSave={(changes) => saveTicket(openTicket.id, changes)}
          onDelete={() => removeTicket(openTicket.id)}
          onClose={() => setOpenTicketId(null)}
        />
      )}
    </div>
  );
}
