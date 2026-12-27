import { AddForm } from "../../components/AddForm/AddForm";
import type { Label } from "../labels/label";
import type { TicketMove } from "../tickets/moveTicket";
import type { Ticket } from "../tickets/ticket";
import { TicketCard } from "../tickets/TicketCard";
import { BoardColumn } from "./BoardColumn";
import "./BoardColumns.css";
import type { Column } from "./column";
import { DraggableTicket } from "./drag/DraggableTicket";
import { TicketDragArea } from "./drag/TicketDragArea";

interface BoardColumnsProps {
  columns: Column[];
  tickets: Ticket[];
  labels: Label[];
  projectKey: string;
  onAddTicket: (columnId: string, title: string) => Promise<void>;
  onOpenTicket: (id: string) => void;
  onMoveTicket: (move: TicketMove) => void;
}

/** The columns side by side, with tickets that can be dragged between them. */
export function BoardColumns({
  columns,
  tickets,
  labels,
  projectKey,
  onAddTicket,
  onOpenTicket,
  onMoveTicket,
}: BoardColumnsProps) {
  function cardProps(ticket: Ticket) {
    return {
      ticket,
      projectKey,
      labels,
      onOpen: () => onOpenTicket(ticket.id),
    };
  }

  return (
    <TicketDragArea
      tickets={tickets}
      columns={columns}
      projectKey={projectKey}
      onMove={onMoveTicket}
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
                    onAdd={(title) => onAddTicket(column.id, title)}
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
  );
}
