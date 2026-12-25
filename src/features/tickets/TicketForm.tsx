import { type FormEvent, useState } from "react";
import { Button } from "../../components/Button/Button";
import { Field } from "../../components/Field/Field";
import type { Label } from "../labels/label";
import { LabelPicker } from "../labels/LabelPicker";
import { PRIORITY_NAMES, type Priority } from "./priority";
import type { TicketChanges } from "./ticket";
import "./TicketForm.css";

interface TicketFormProps {
  draft: TicketChanges;
  onChange: (draft: TicketChanges) => void;
  labels: Label[];
  onCreateLabel: (name: string) => Promise<Label>;
  /** Rejects with a message to show if the ticket can't be saved. */
  onSave: () => Promise<void>;
  onCancel: () => void;
  onDelete: () => void;
}

export function TicketForm({
  draft,
  onChange,
  labels,
  onCreateLabel,
  onSave,
  onCancel,
  onDelete,
}: TicketFormProps) {
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setIsSaving(true);
    setError(null);
    try {
      await onSave();
    } catch (reason) {
      setError(String(reason));
      setIsSaving(false);
    }
  }

  return (
    <form className="ticket-form" onSubmit={submit}>
      <Field label="Title">
        <input
          required
          value={draft.title}
          onChange={(event) =>
            onChange({ ...draft, title: event.target.value })
          }
        />
      </Field>
      <Field label="Description">
        <textarea
          rows={8}
          value={draft.description}
          onChange={(event) =>
            onChange({ ...draft, description: event.target.value })
          }
        />
      </Field>
      <Field label="Priority">
        <select
          value={draft.priority}
          onChange={(event) =>
            onChange({ ...draft, priority: event.target.value as Priority })
          }
        >
          {Object.entries(PRIORITY_NAMES).map(([priority, name]) => (
            <option key={priority} value={priority}>
              {name}
            </option>
          ))}
        </select>
      </Field>
      <LabelPicker
        labels={labels}
        selectedIds={draft.labelIds}
        onChange={(labelIds) => onChange({ ...draft, labelIds })}
        onCreate={onCreateLabel}
      />
      {error && (
        <p className="ticket-form-error" role="alert">
          {error}
        </p>
      )}
      <div className="ticket-form-actions">
        <Button type="submit" variant="primary" disabled={isSaving}>
          Save
        </Button>
        <Button onClick={onCancel}>Cancel</Button>
        <Button variant="danger" onClick={onDelete}>
          Delete ticket
        </Button>
      </div>
    </form>
  );
}
