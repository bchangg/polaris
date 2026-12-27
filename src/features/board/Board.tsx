import { useState } from "react";
import { Button } from "../../components/Button/Button";
import { moveAmongAll } from "../filters/moveAmongAll";
import { TicketFilterBar } from "../filters/TicketFilterBar";
import { useTicketFilter } from "../filters/useTicketFilter";
import { ManageLabelsDialog } from "../labels/ManageLabelsDialog";
import { useLabels } from "../labels/useLabels";
import type { Project } from "../projects/project";
import { TicketDialog } from "../tickets/TicketDialog";
import { useTickets } from "../tickets/useTickets";
import "./Board.css";
import { BoardColumns } from "./BoardColumns";
import { ColumnDialog } from "./ColumnDialog";
import { useColumns } from "./useColumns";

export function Board({ project }: { project: Project }) {
  const {
    columns,
    error: columnsError,
    addColumn,
    renameColumn,
    moveColumn,
    removeColumn,
  } = useColumns(project.id);
  const {
    labels,
    error: labelsError,
    addLabel,
    renameLabel,
    removeLabel,
  } = useLabels(project.id);
  const {
    tickets,
    error: ticketsError,
    moveError,
    addTicket,
    saveTicket,
    moveTicket,
    removeTicket,
    reloadAfter,
  } = useTickets(project.id);
  const { filter, setFilter, visibleTickets, hiddenNewTicket, noteAdded } =
    useTicketFilter(tickets, labels, project.key);
  const [editedColumnId, setEditedColumnId] = useState<string | null>(null);
  const editedColumn = columns.find((column) => column.id === editedColumnId);
  const [isManagingLabels, setIsManagingLabels] = useState(false);
  const [openTicketId, setOpenTicketId] = useState<string | null>(null);
  const openTicket = tickets.find((ticket) => ticket.id === openTicketId);
  const error = columnsError ?? labelsError ?? ticketsError ?? moveError;

  return (
    <div className="board">
      <header className="board-header">
        <h1>{project.name}</h1>
        <span>{project.key}</span>
        <Button onClick={() => setIsManagingLabels(true)}>Manage labels</Button>
      </header>
      <TicketFilterBar
        filter={filter}
        onChange={setFilter}
        labels={labels}
        visibleCount={visibleTickets.length}
        totalCount={tickets.length}
        hiddenNewTicket={
          hiddenNewTicket && `${project.key}-${hiddenNewTicket.number}`
        }
      />
      {error && (
        <p className="board-error" role="alert">
          {error}
        </p>
      )}
      <BoardColumns
        columns={columns}
        tickets={visibleTickets}
        labels={labels}
        projectKey={project.key}
        onAddColumn={addColumn}
        onEditColumn={setEditedColumnId}
        onAddTicket={async (columnId, title) =>
          noteAdded(await addTicket(columnId, title))
        }
        onOpenTicket={setOpenTicketId}
        onMoveTicket={(move) =>
          moveTicket(moveAmongAll(tickets, visibleTickets, move))
        }
      />
      {editedColumn && (
        <ColumnDialog
          key={editedColumn.id}
          column={editedColumn}
          columns={columns}
          ticketCount={
            tickets.filter((ticket) => ticket.columnId === editedColumn.id)
              .length
          }
          onRename={(name) => renameColumn(editedColumn.id, name)}
          onMove={(index) => moveColumn(editedColumn.id, index)}
          onDelete={(moveTicketsTo) =>
            reloadAfter(() => removeColumn(editedColumn.id, moveTicketsTo))
          }
          onClose={() => setEditedColumnId(null)}
        />
      )}
      {isManagingLabels && (
        <ManageLabelsDialog
          labels={labels}
          countTickets={(id) =>
            tickets.filter((ticket) => ticket.labelIds.includes(id)).length
          }
          onRename={renameLabel}
          onDelete={(id) => reloadAfter(() => removeLabel(id))}
          onClose={() => setIsManagingLabels(false)}
        />
      )}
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
