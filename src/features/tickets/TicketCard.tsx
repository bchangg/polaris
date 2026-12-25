import type { Label } from "../labels/label";
import { LabelChip } from "../labels/LabelChip";
import { PRIORITY_NAMES } from "./priority";
import type { Ticket } from "./ticket";
import "./TicketCard.css";

interface TicketCardProps {
  ticket: Ticket;
  projectKey: string;
  /** All of the project's labels. The card picks out its own. */
  labels: Label[];
  onOpen: () => void;
}

export function TicketCard({
  ticket,
  projectKey,
  labels,
  onOpen,
}: TicketCardProps) {
  return (
    <button type="button" className="ticket-card" onClick={onOpen}>
      <span className="ticket-card-title">{ticket.title}</span>
      <span className="ticket-card-details">
        <span>
          {projectKey}-{ticket.number}
        </span>
        {ticket.priority !== "none" && (
          <span className={`ticket-card-priority-${ticket.priority}`}>
            {PRIORITY_NAMES[ticket.priority]}
          </span>
        )}
        {labels
          .filter((label) => ticket.labelIds.includes(label.id))
          .map((label) => (
            <LabelChip key={label.id} label={label} />
          ))}
      </span>
    </button>
  );
}
