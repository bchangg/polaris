import { useState } from "react";
import { Button } from "../../components/Button/Button";
import { ConfirmPrompt } from "../../components/ConfirmPrompt/ConfirmPrompt";
import { Dialog } from "../../components/Dialog/Dialog";
import type { Label } from "./label";
import { LabelRow } from "./LabelRow";
import "./ManageLabelsDialog.css";

interface ManageLabelsDialogProps {
  labels: Label[];
  /** How many tickets have the label. */
  countTickets: (id: string) => number;
  onRename: (id: string, name: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onClose: () => void;
}

/** Lists a project's labels, to rename or delete. */
export function ManageLabelsDialog({
  labels,
  countTickets,
  onRename,
  onDelete,
  onClose,
}: ManageLabelsDialogProps) {
  const [deleting, setDeleting] = useState<Label | null>(null);

  function questionFor(label: Label) {
    const count = countTickets(label.id);
    const use = count === 1 ? "1 ticket uses it" : `${count} tickets use it`;
    return `Delete the label ${label.name}? ${use}. No tickets will be deleted.`;
  }

  return (
    <Dialog title="Manage labels" onDismiss={onClose}>
      {labels.length === 0 && (
        <p>No labels yet. You can add them to a ticket.</p>
      )}
      <ul className="manage-labels">
        {labels.map((label) => (
          <LabelRow
            key={label.id}
            label={label}
            onRename={(name) => onRename(label.id, name)}
            onDelete={() => setDeleting(label)}
          />
        ))}
      </ul>
      <Button onClick={onClose}>Close</Button>
      {deleting && (
        <ConfirmPrompt
          key={deleting.id}
          question={questionFor(deleting)}
          confirmLabel="Delete label"
          onConfirm={async () => {
            await onDelete(deleting.id);
            setDeleting(null);
          }}
          onCancel={() => setDeleting(null)}
        />
      )}
    </Dialog>
  );
}
