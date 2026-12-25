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
}

export function TicketCard({ ticket, projectKey, labels }: TicketCardProps) {
  return (
    <article className="ticket-card">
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
    </article>
  );
}
