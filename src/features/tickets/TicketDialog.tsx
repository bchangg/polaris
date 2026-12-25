import { useState } from "react";
import { Dialog } from "../../components/Dialog/Dialog";
import type { Label } from "../labels/label";
import { ConfirmPrompt } from "./ConfirmPrompt";
import { hasChanges } from "./hasChanges";
import type { Ticket, TicketChanges } from "./ticket";
import { TicketForm } from "./TicketForm";

interface TicketDialogProps {
  ticket: Ticket;
  projectKey: string;
  labels: Label[];
  onCreateLabel: (name: string) => Promise<Label>;
  onSave: (changes: TicketChanges) => Promise<void>;
  onClose: () => void;
}

/** Shows one ticket in full, to read or edit. */
export function TicketDialog({
  ticket,
  projectKey,
  labels,
  onCreateLabel,
  onSave,
  onClose,
}: TicketDialogProps) {
  const [draft, setDraft] = useState<TicketChanges>({
    title: ticket.title,
    description: ticket.description,
    priority: ticket.priority,
    labelIds: ticket.labelIds,
  });
  const [isDiscarding, setIsDiscarding] = useState(false);

  function closeUnlessChanged() {
    if (hasChanges(ticket, draft)) setIsDiscarding(true);
    else onClose();
  }

  return (
    <Dialog
      title={`${projectKey}-${ticket.number}`}
      onDismiss={closeUnlessChanged}
    >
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
      />
      {isDiscarding && (
        <ConfirmPrompt
          question="Discard your changes to this ticket?"
          confirmLabel="Discard changes"
          onConfirm={onClose}
          onCancel={() => setIsDiscarding(false)}
        />
      )}
    </Dialog>
  );
}
