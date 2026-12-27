import { type FormEvent, useState } from "react";
import { Button } from "../../components/Button/Button";
import type { Label } from "./label";
import { LabelChip } from "./LabelChip";

interface LabelRowProps {
  label: Label;
  /** Rejects with a message to show if the label can't be renamed. */
  onRename: (name: string) => Promise<void>;
  onDelete: () => void;
}

/** One label, to rename or delete. */
export function LabelRow({ label, onRename, onDelete }: LabelRowProps) {
  const [name, setName] = useState(label.name);
  const [error, setError] = useState<string | null>(null);

  async function rename(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      await onRename(name);
    } catch (reason) {
      setError(String(reason));
    }
  }

  return (
    <li>
      <LabelChip label={label} />
      <form onSubmit={rename}>
        <input
          required
          aria-label={`Name of ${label.name}`}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <Button type="submit" aria-label={`Rename ${label.name}`}>
          Rename
        </Button>
        <Button
          variant="danger"
          aria-label={`Delete ${label.name}`}
          onClick={onDelete}
        >
          Delete
        </Button>
      </form>
      {error && <p role="alert">{error}</p>}
    </li>
  );
}
