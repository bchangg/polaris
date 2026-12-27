import { useState } from "react";
import { ConfirmPrompt } from "../../components/ConfirmPrompt/ConfirmPrompt";
import { Dialog } from "../../components/Dialog/Dialog";
import type { Label } from "../labels/label";
import { hasChanges } from "./hasChanges";
import type { Ticket, TicketChanges } from "./ticket";
import { TicketForm } from "./TicketForm";

interface TicketDialogProps {
  ticket: Ticket;
  projectKey: string;
  labels: Label[];
  onCreateLabel: (name: string) => Promise<Label>;
  onSave: (changes: TicketChanges) => Promise<void>;
  onDelete: () => Promise<void>;
  onClose: () => void;
}

/** Shows one ticket in full, to read or edit. */
export function TicketDialog({
  ticket,
  projectKey,
  labels,
  onCreateLabel,
  onSave,
  onDelete,
  onClose,
}: TicketDialogProps) {
  const [draft, setDraft] = useState<TicketChanges>({
    title: ticket.title,
    description: ticket.description,
    priority: ticket.priority,
    labelIds: ticket.labelIds,
  });
  const [asking, setAsking] = useState<"discard" | "delete" | null>(null);
  const name = `${projectKey}-${ticket.number}`;

  function closeUnlessChanged() {
    if (hasChanges(ticket, draft)) setAsking("discard");
    else onClose();
  }

  return (
    <Dialog title={name} onDismiss={closeUnlessChanged}>
      <TicketForm
        draft={draft}
        onChange={setDraft}
        labels={labels}
        onCreateLabel={onCreateLabel}
        onSave={async () => {
          await onSave(draft);
          onClose();
        }}
        onCancel={closeUnlessChanged}
        onDelete={() => setAsking("delete")}
      />
      {asking === "discard" && (
        <ConfirmPrompt
          question="Discard your changes to this ticket?"
          confirmLabel="Discard changes"
          onConfirm={onClose}
          onCancel={() => setAsking(null)}
        />
      )}
      {asking === "delete" && (
        <ConfirmPrompt
          question={`Delete ${name}? This can't be undone.`}
          confirmLabel={`Delete ${name}`}
          onConfirm={async () => {
            await onDelete();
            onClose();
          }}
          onCancel={() => setAsking(null)}
        />
      )}
    </Dialog>
  );
}
