import { type FormEvent, useState } from "react";
import { Button } from "../../components/Button/Button";
import { Dialog } from "../../components/Dialog/Dialog";
import { Field } from "../../components/Field/Field";
import type { Column } from "./column";
import "./ColumnDialog.css";
import { DeleteColumnPrompt } from "./DeleteColumnPrompt";

interface ColumnDialogProps {
  column: Column;
  /** All of the board's columns, from left to right. */
  columns: Column[];
  ticketCount: number;
  onRename: (name: string) => Promise<void>;
  onMove: (index: number) => Promise<void>;
  onDelete: (moveTicketsTo: string | null) => Promise<void>;
  onClose: () => void;
}

/** Renames, moves or deletes one column. */
export function ColumnDialog({
  column,
  columns,
  ticketCount,
  onRename,
  onMove,
  onDelete,
  onClose,
}: ColumnDialogProps) {
  const [name, setName] = useState(column.name);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const index = columns.indexOf(column);

  async function save(change: () => Promise<void>) {
    if (isSaving) return;
    setIsSaving(true);
    setError(null);
    try {
      await change();
    } catch (reason) {
      setError(String(reason));
    } finally {
      setIsSaving(false);
    }
  }

  function rename(event: FormEvent) {
    event.preventDefault();
    save(async () => {
      await onRename(name);
      onClose();
    });
  }

  function moveButton(label: string, newIndex: number) {
    const isPossible = newIndex >= 0 && newIndex < columns.length;
    // A disabled button would lose the keyboard focus on reaching the end.
    return (
      <Button
        aria-disabled={!isPossible}
        onClick={() => isPossible && save(() => onMove(newIndex))}
      >
        {label}
      </Button>
    );
  }

  return (
    <Dialog title="Edit column" onDismiss={onClose}>
      <form className="column-dialog-form" onSubmit={rename}>
        <Field label="Name">
          <input
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </Field>
        <div className="column-dialog-actions">
          {moveButton("Move left", index - 1)}
          {moveButton("Move right", index + 1)}
        </div>
        {error && <p role="alert">{error}</p>}
        <div className="column-dialog-actions">
          <Button type="submit" variant="primary">
            Save
          </Button>
          <Button onClick={onClose}>Close</Button>
          {columns.length > 1 ? (
            <Button variant="danger" onClick={() => setIsDeleting(true)}>
              Delete column
            </Button>
          ) : (
            <span className="column-dialog-note">
              A board needs at least one column.
            </span>
          )}
        </div>
      </form>
      {isDeleting && (
        <DeleteColumnPrompt
          column={column}
          otherColumns={columns.filter((one) => one !== column)}
          ticketCount={ticketCount}
          onDelete={async (moveTicketsTo) => {
            await onDelete(moveTicketsTo);
            onClose();
          }}
          onCancel={() => setIsDeleting(false)}
        />
      )}
    </Dialog>
  );
}
