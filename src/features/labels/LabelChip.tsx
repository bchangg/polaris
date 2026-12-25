import type { Label } from "./label";
import "./LabelChip.css";

export function LabelChip({ label }: { label: Label }) {
  return (
    <span className={`label-chip label-chip-${label.color}`}>{label.name}</span>
  );
}
