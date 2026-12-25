import { type FormEvent, useState } from "react";
import { Button } from "../../components/Button/Button";
import "./AddTicketForm.css";

interface AddTicketFormProps {
  /** Rejects with a message to show if the ticket can't be created. */
  onAdd: (title: string) => Promise<void>;
}

/** A button that opens into a title box, and stays open to add several in a row. */
export function AddTicketForm({ onAdd }: AddTicketFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  function close() {
    setIsOpen(false);
    setTitle("");
    setError(null);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    // A second Enter while saving would add the ticket twice.
    if (isSaving) return;
    setIsSaving(true);
    setError(null);
    try {
      await onAdd(title);
      setTitle("");
    } catch (reason) {
      setError(String(reason));
    } finally {
      setIsSaving(false);
    }
  }

  if (!isOpen) {
    return (
      <button
        type="button"
        className="add-ticket-open"
        onClick={() => setIsOpen(true)}
      >
        Add ticket
      </button>
    );
  }

  return (
    <form className="add-ticket-form" onSubmit={submit}>
      <input
        autoFocus
        required
        aria-label="Ticket title"
        placeholder="Ticket title"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        onKeyDown={(event) => event.key === "Escape" && close()}
      />
      {error && (
        <p className="add-ticket-error" role="alert">
          {error}
        </p>
      )}
      <div className="add-ticket-actions">
        <Button type="submit" variant="primary">
          Add
        </Button>
        <Button onClick={close}>Close</Button>
      </div>
    </form>
  );
}
