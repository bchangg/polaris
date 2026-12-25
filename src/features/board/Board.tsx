import { useLabels } from "../labels/useLabels";
import type { Project } from "../projects/project";
import { AddTicketForm } from "../tickets/AddTicketForm";
import { TicketCard } from "../tickets/TicketCard";
import { useTickets } from "../tickets/useTickets";
import "./Board.css";
import { BoardColumn } from "./BoardColumn";
import { useColumns } from "./useColumns";

export function Board({ project }: { project: Project }) {
  const { columns, error: columnsError } = useColumns(project.id);
  const { labels, error: labelsError } = useLabels(project.id);
  const { tickets, error: ticketsError, addTicket } = useTickets(project.id);
  const error = columnsError ?? labelsError ?? ticketsError;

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
      <div className="board-columns">
        {columns.map((column) => (
          <BoardColumn
            key={column.id}
            column={column}
            footer={
              <AddTicketForm onAdd={(title) => addTicket(column.id, title)} />
            }
          >
            {tickets
              .filter((ticket) => ticket.columnId === column.id)
              .map((ticket) => (
                <li key={ticket.id}>
                  <TicketCard
                    ticket={ticket}
                    projectKey={project.key}
                    labels={labels}
                  />
                </li>
              ))}
          </BoardColumn>
        ))}
      </div>
    </div>
  );
}
