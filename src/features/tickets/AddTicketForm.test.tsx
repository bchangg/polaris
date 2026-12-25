import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { AddTicketForm } from "./AddTicketForm";

test("stays open and empty after adding, ready for the next ticket", async () => {
  const user = userEvent.setup();
  const onAdd = vi.fn().mockResolvedValue(undefined);
  render(<AddTicketForm onAdd={onAdd} />);

  await user.click(screen.getByRole("button", { name: "Add ticket" }));
  await user.keyboard("First{Enter}");
  await user.keyboard("Second{Enter}");

  expect(onAdd.mock.calls).toEqual([["First"], ["Second"]]);
  expect(screen.getByLabelText("Ticket title")).toHaveValue("");
});

test("keeps the title when the ticket is refused", async () => {
  const user = userEvent.setup();
  const onAdd = vi.fn().mockRejectedValue("That column no longer exists.");
  render(<AddTicketForm onAdd={onAdd} />);

  await user.click(screen.getByRole("button", { name: "Add ticket" }));
  await user.keyboard("First{Enter}");

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "That column no longer exists.",
  );
  expect(screen.getByLabelText("Ticket title")).toHaveValue("First");
});

test("Escape closes it", async () => {
  const user = userEvent.setup();
  render(<AddTicketForm onAdd={vi.fn()} />);

  await user.click(screen.getByRole("button", { name: "Add ticket" }));
  await user.keyboard("First{Escape}");

  expect(screen.getByRole("button", { name: "Add ticket" })).toBeVisible();
});
