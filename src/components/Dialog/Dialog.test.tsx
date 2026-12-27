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

test("closes before it leaves the page, so the browser can restore the focus", () => {
  let wasOnPage = false;
  const close = vi
    .spyOn(HTMLDialogElement.prototype, "close")
    .mockImplementation(function (this: HTMLDialogElement) {
      wasOnPage = this.isConnected;
    });
  const { unmount } = render(
    <Dialog title="Edit" onDismiss={vi.fn()}>
      Text
    </Dialog>,
  );

  unmount();
  expect(wasOnPage).toBe(true);
  close.mockRestore();
});
