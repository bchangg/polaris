import type { Label } from "./label";
import { LabelChip } from "./LabelChip";
import "./LabelOptions.css";

interface LabelOptionsProps {
  labels: Label[];
  selectedIds: string[];
  onChange: (selectedIds: string[]) => void;
}

/** A checkbox for each label. */
export function LabelOptions({
  labels,
  selectedIds,
  onChange,
}: LabelOptionsProps) {
  function toggle(id: string) {
    onChange(
      selectedIds.includes(id)
        ? selectedIds.filter((selected) => selected !== id)
        : [...selectedIds, id],
    );
  }

  return (
    <div className="label-options">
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
  );
}
