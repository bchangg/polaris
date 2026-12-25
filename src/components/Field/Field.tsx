import type { ReactNode } from "react";
import "./Field.css";

interface FieldProps {
  label: string;
  /** One input, select or textarea. */
  children: ReactNode;
}

/** A form control with its label above it. */
export function Field({ label, children }: FieldProps) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}
