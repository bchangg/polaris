import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { AddForm } from "./AddForm";

test("stays open and empty after adding, ready for the next one", async () => {
  const user = userEvent.setup();
  const onAdd = vi.fn().mockResolvedValue(undefined);
  render(<AddForm label="Add ticket" inputLabel="Ticket title" onAdd={onAdd} />);

  await user.click(screen.getByRole("button", { name: "Add ticket" }));
  await user.keyboard("First{Enter}");
  await user.keyboard("Second{Enter}");

  expect(onAdd.mock.calls).toEqual([["First"], ["Second"]]);
  expect(screen.getByLabelText("Ticket title")).toHaveValue("");
});

test("keeps the text when it is refused", async () => {
  const user = userEvent.setup();
  const onAdd = vi.fn().mockRejectedValue("That column no longer exists.");
  render(<AddForm label="Add ticket" inputLabel="Ticket title" onAdd={onAdd} />);

  await user.click(screen.getByRole("button", { name: "Add ticket" }));
  await user.keyboard("First{Enter}");

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "That column no longer exists.",
  );
  expect(screen.getByLabelText("Ticket title")).toHaveValue("First");
});

test("Escape closes it", async () => {
  const user = userEvent.setup();
  render(<AddForm label="Add ticket" inputLabel="Ticket title" onAdd={vi.fn()} />);

  await user.click(screen.getByRole("button", { name: "Add ticket" }));
  await user.keyboard("First{Escape}");

  expect(screen.getByRole("button", { name: "Add ticket" })).toBeVisible();
});
