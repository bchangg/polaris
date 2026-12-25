import { useState } from "react";
import { Button } from "../../components/Button/Button";
import type { Label } from "./label";
import { LabelChip } from "./LabelChip";
import "./LabelPicker.css";

interface LabelPickerProps {
  labels: Label[];
  selectedIds: string[];
  onChange: (selectedIds: string[]) => void;
  /** Rejects with a message to show if the label can't be created. */
  onCreate: (name: string) => Promise<Label>;
}

/** Ticks labels on and off, and adds new ones. It can sit inside a larger form. */
export function LabelPicker({
  labels,
  selectedIds,
  onChange,
  onCreate,
}: LabelPickerProps) {
  const [newName, setNewName] = useState("");
  const [error, setError] = useState<string | null>(null);

  function toggle(id: string) {
    onChange(
      selectedIds.includes(id)
        ? selectedIds.filter((selected) => selected !== id)
        : [...selectedIds, id],
    );
  }

  async function create() {
    setError(null);
    try {
      const label = await onCreate(newName);
      onChange([...selectedIds, label.id]);
      setNewName("");
    } catch (reason) {
      setError(String(reason));
    }
  }

  return (
    <fieldset className="label-picker">
      <legend>Labels</legend>
      {labels.length > 0 && (
        <div className="label-picker-options">
          {labels.map((label) => (
            <label key={label.id}>
              <input
                type="checkbox"
                checked={selectedIds.includes(label.id)}
                onChange={() => toggle(label.id)}
              />
              <LabelChip label={label} />
            </label>
          ))}
        </div>
      )}
      <div className="label-picker-new">
        <input
          aria-label="New label"
          placeholder="New label"
          value={newName}
          onChange={(event) => setNewName(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            // Otherwise Enter would submit the form around this.
            event.preventDefault();
            create();
          }}
        />
        <Button onClick={create}>Add label</Button>
      </div>
      {error && (
        <p className="label-picker-error" role="alert">
          {error}
        </p>
      )}
    </fieldset>
  );
}
