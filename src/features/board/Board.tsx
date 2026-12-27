import { useState } from "react";
import { AddForm } from "../../components/AddForm/AddForm";
import { useLabels } from "../labels/useLabels";
import type { Project } from "../projects/project";
import type { Ticket } from "../tickets/ticket";
import { TicketCard } from "../tickets/TicketCard";
import { TicketDialog } from "../tickets/TicketDialog";
import { useTickets } from "../tickets/useTickets";
import "./Board.css";
import { BoardColumn } from "./BoardColumn";
import { DraggableTicket } from "./drag/DraggableTicket";
import { TicketDragArea } from "./drag/TicketDragArea";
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

  function cardProps(ticket: Ticket) {
    return {
      ticket,
      projectKey: project.key,
      labels,
      onOpen: () => setOpenTicketId(ticket.id),
    };
  }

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
      <TicketDragArea
        tickets={tickets}
        columns={columns}
        projectKey={project.key}
        onMove={moveTicket}
        renderCard={(ticket) => <TicketCard {...cardProps(ticket)} />}
      >
        {(shownTickets) => (
          <div className="board-columns">
            {columns.map((column) => {
              const inColumn = shownTickets.filter(
                (ticket) => ticket.columnId === column.id,
              );
              return (
                <BoardColumn
                  key={column.id}
                  column={column}
                  ticketIds={inColumn.map((ticket) => ticket.id)}
                  footer={
                    <AddForm
                      label="Add ticket"
                      inputLabel="Ticket title"
                      onAdd={(title) => addTicket(column.id, title)}
                    />
                  }
                >
                  {inColumn.map((ticket) => (
                    <DraggableTicket key={ticket.id} {...cardProps(ticket)} />
                  ))}
                </BoardColumn>
              );
            })}
          </div>
        )}
      </TicketDragArea>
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
