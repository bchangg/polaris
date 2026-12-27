import { type ReactNode, useLayoutEffect, useRef } from "react";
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

  // An ordinary effect would close it too late, after it has left the page, and the
  // browser would not put the focus back where it was.
  useLayoutEffect(() => {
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
