import { type ReactNode, useEffect, useRef } from "react";
import "./Dialog.css";

interface DialogProps {
  title: string;
  /** Called when Escape is pressed. The parent decides whether to close. */
  onDismiss: () => void;
  children: ReactNode;
}

/** A window over the page. It is open for as long as it is rendered. */
export function Dialog({ title, onDismiss, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onDismiss();
      }}
    >
      <h2>{title}</h2>
      {children}
    </dialog>
  );
}
