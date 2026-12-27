import { type FormEvent, useState } from "react";
import { Button } from "../Button/Button";
import "./AddForm.css";

interface AddFormProps {
  /** What the closed button says, such as "Add ticket". */
  label: string;
  /** What to type, such as "Ticket title". */
  inputLabel: string;
  /** Rejects with a message to show if it can't be added. */
  onAdd: (text: string) => Promise<void>;
}

/** A button that opens into a text box, and stays open to add several in a row. */
export function AddForm({ label, inputLabel, onAdd }: AddFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  function close() {
    setIsOpen(false);
    setText("");
    setError(null);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    // A second Enter while saving would add it twice.
    if (isSaving) return;
    setIsSaving(true);
    setError(null);
    try {
      await onAdd(text);
      setText("");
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
        className="add-form-open"
        onClick={() => setIsOpen(true)}
      >
        {label}
      </button>
    );
  }

  return (
    <form className="add-form" onSubmit={submit}>
      <input
        autoFocus
        required
        aria-label={inputLabel}
        placeholder={inputLabel}
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => event.key === "Escape" && close()}
      />
      {error && (
        <p className="add-form-error" role="alert">
          {error}
        </p>
      )}
      <div className="add-form-actions">
        <Button type="submit" variant="primary">
          Add
        </Button>
        <Button onClick={close}>Close</Button>
      </div>
    </form>
  );
}
