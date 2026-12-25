import { createEvent, fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { Dialog } from "./Dialog";

test("Escape asks to close, but leaves the decision to the parent", () => {
  const onDismiss = vi.fn();
  render(
    <Dialog title="PDA-1" onDismiss={onDismiss}>
      Contents
    </Dialog>,
  );
  const dialog = screen.getByRole("dialog", { name: "PDA-1" });

  // Browsers send `cancel` for Escape, and close the dialog unless it is prevented.
  const cancel = createEvent("cancel", dialog, { cancelable: true });
  fireEvent(dialog, cancel);

  expect(onDismiss).toHaveBeenCalledOnce();
  expect(cancel.defaultPrevented).toBe(true);
});
