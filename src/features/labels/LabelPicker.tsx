import { useState } from "react";
import { Button } from "../../components/Button/Button";
import type { Label } from "./label";
import { LabelOptions } from "./LabelOptions";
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
        <LabelOptions
          labels={labels}
          selectedIds={selectedIds}
          onChange={onChange}
        />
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
