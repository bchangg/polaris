import { type ReactNode, useState } from "react";
import { Button } from "../Button/Button";
import "./ConfirmPrompt.css";

interface ConfirmPromptProps {
  question: string;
  confirmLabel: string;
  /** May reject with a message to show. */
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
  /** Anything to choose before confirming. */
  children?: ReactNode;
}

/** Asks before something that can't be undone. */
export function ConfirmPrompt({
  question,
  confirmLabel,
  onConfirm,
  onCancel,
  children,
}: ConfirmPromptProps) {
  const [error, setError] = useState<string | null>(null);

  async function confirm() {
    setError(null);
    try {
      await onConfirm();
    } catch (reason) {
      setError(String(reason));
    }
  }

  return (
    <div className="confirm-prompt" role="group" aria-label={question}>
      <p>{question}</p>
      {children}
      {error && <p role="alert">{error}</p>}
      <div className="confirm-prompt-actions">
        <Button autoFocus onClick={onCancel}>
          Go back
        </Button>
        <Button variant="danger" onClick={confirm}>
          {confirmLabel}
        </Button>
      </div>
    </div>
  );
}
