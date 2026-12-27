import { useState } from "react";
import { ConfirmPrompt } from "../../components/ConfirmPrompt/ConfirmPrompt";
import { Field } from "../../components/Field/Field";
import type { Column } from "./column";

interface DeleteColumnPromptProps {
  column: Column;
  /** Where its tickets can go. */
  otherColumns: Column[];
  ticketCount: number;
  onDelete: (moveTicketsTo: string | null) => Promise<void>;
  onCancel: () => void;
}

/** Confirms deleting a column, and asks where its tickets should go. */
export function DeleteColumnPrompt({
  column,
  otherColumns,
  ticketCount,
  onDelete,
  onCancel,
}: DeleteColumnPromptProps) {
  const [destinationId, setDestinationId] = useState(otherColumns[0].id);
  const hasTickets = ticketCount > 0;
  const tickets = ticketCount === 1 ? "1 ticket" : `${ticketCount} tickets`;

  return (
    <ConfirmPrompt
      question={`Delete the column ${column.name}? This can't be undone.`}
      confirmLabel={`Delete ${column.name}`}
      onConfirm={() => onDelete(hasTickets ? destinationId : null)}
      onCancel={onCancel}
    >
      {hasTickets && (
        <Field label={`Move its ${tickets} to`}>
          <select
            value={destinationId}
            onChange={(event) => setDestinationId(event.target.value)}
          >
            {otherColumns.map((other) => (
              <option key={other.id} value={other.id}>
                {other.name}
              </option>
            ))}
          </select>
        </Field>
      )}
    </ConfirmPrompt>
  );
}
