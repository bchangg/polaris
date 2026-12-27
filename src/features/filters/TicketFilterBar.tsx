import { useRef } from "react";
import { Button } from "../../components/Button/Button";
import type { Label } from "../labels/label";
import { LabelOptions } from "../labels/LabelOptions";
import { PRIORITY_NAMES, type Priority } from "../tickets/priority";
import { isFiltering, NO_FILTER, type TicketFilter } from "./ticketFilter";
import "./TicketFilterBar.css";

interface TicketFilterBarProps {
  filter: TicketFilter;
  onChange: (filter: TicketFilter) => void;
  labels: Label[];
  visibleCount: number;
  totalCount: number;
  /** The name of a ticket that was just added and is hidden, such as `PDA-12`. */
  hiddenNewTicket?: string;
}

export function TicketFilterBar({
  filter,
  onChange,
  labels,
  visibleCount,
  totalCount,
  hiddenNewTicket,
}: TicketFilterBarProps) {
  const searchRef = useRef<HTMLInputElement>(null);
  const isActive = isFiltering(filter);

  function clear() {
    onChange(NO_FILTER);
    // The button that was pressed is about to go.
    searchRef.current?.focus();
  }

  return (
    <div className="ticket-filter-bar" role="search">
      <input
        ref={searchRef}
        type="search"
        aria-label="Search tickets"
        placeholder="Search tickets"
        value={filter.text}
        onChange={(event) => onChange({ ...filter, text: event.target.value })}
      />
      <label>
        Priority{" "}
        <select
          value={filter.priority ?? ""}
          onChange={(event) =>
            onChange({
              ...filter,
              priority: (event.target.value || null) as Priority | null,
            })
          }
        >
          <option value="">Any</option>
          {Object.entries(PRIORITY_NAMES).map(([priority, name]) => (
            <option key={priority} value={priority}>
              {name}
            </option>
          ))}
        </select>
      </label>
      {labels.length > 0 && (
        <div role="group" aria-label="Filter by label">
          <LabelOptions
            labels={labels}
            selectedIds={filter.labelIds}
            onChange={(labelIds) => onChange({ ...filter, labelIds })}
          />
        </div>
      )}
      {isActive && <Button onClick={clear}>Clear filters</Button>}
      <div role="status">
        {isActive && (
          <p>
            {visibleCount === 0
              ? "No tickets match"
              : `${visibleCount} of ${totalCount} tickets match`}
          </p>
        )}
        {hiddenNewTicket && (
          <p>{hiddenNewTicket} was added, but the filters hide it.</p>
        )}
      </div>
    </div>
  );
}
