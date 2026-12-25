import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test } from "vitest";
import App from "../src/App";
import { startFakeBackend } from "./fakeBackend";

beforeEach(() => {
  startFakeBackend([{ id: "1", name: "My App", key: "APP" }]);
  render(<App />);
});

/** Adds a ticket to a column, and returns the column to look in. */
async function addTicket(columnName: string, title: string) {
  const user = userEvent.setup();
  const column = within(await screen.findByRole("region", { name: columnName }));
  await user.click(column.getByRole("button", { name: "Add ticket" }));
  await user.keyboard(`${title}{Enter}`);
  await column.findByText(title);
  await user.keyboard("{Escape}");
  return column;
}

test("I can add tickets to a column, and each gets the next number", async () => {
  await addTicket("To do", "Fix the login page");
  const column = await addTicket("To do", "Write the help page");

  const cards = column.getAllByRole("listitem");
  expect(cards.map((card) => card.textContent)).toEqual([
    "Fix the login pageAPP-1",
    "Write the help pageAPP-2",
  ]);
});

test("I can open a ticket and change everything about it", async () => {
  const user = userEvent.setup();
  const column = await addTicket("Backlog", "Fix login");

  await user.click(column.getByRole("button", { name: /Fix login/ }));
  const dialog = within(screen.getByRole("dialog", { name: "APP-1" }));
  await user.type(dialog.getByLabelText("Title"), " page");
  await user.type(dialog.getByLabelText("Description"), "It is blank");
  await user.selectOptions(dialog.getByLabelText("Priority"), "High");
  await user.type(dialog.getByLabelText("New label"), "Bug{Enter}");
  expect(await dialog.findByRole("checkbox", { name: "Bug" })).toBeChecked();
  await user.click(dialog.getByRole("button", { name: "Save" }));

  const card = await column.findByRole("button", { name: /Fix login page/ });
  expect(card).toHaveTextContent("Fix login pageAPP-1HighBug");
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  await user.click(card);
  expect(screen.getByLabelText("Description")).toHaveValue("It is blank");
});

test("I am asked before losing unsaved changes", async () => {
  const user = userEvent.setup();
  const column = await addTicket("Backlog", "Fix login");
  await user.click(column.getByRole("button", { name: /Fix login/ }));

  await user.type(screen.getByLabelText("Title"), " page");
  await user.click(screen.getByRole("button", { name: "Cancel" }));
  await user.click(screen.getByRole("button", { name: "Go back" }));
  expect(screen.getByLabelText("Title")).toHaveValue("Fix login page");

  await user.click(screen.getByRole("button", { name: "Cancel" }));
  await user.click(screen.getByRole("button", { name: "Discard changes" }));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(column.getByRole("button", { name: /Fix login/ })).toHaveTextContent(
    "Fix loginAPP-1",
  );
});

test("I can delete a ticket, after confirming", async () => {
  const user = userEvent.setup();
  const column = await addTicket("Backlog", "Fix login");
  await user.click(column.getByRole("button", { name: /Fix login/ }));

  await user.click(screen.getByRole("button", { name: "Delete ticket" }));
  expect(column.getByText("Fix login")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Delete APP-1" }));

  await waitFor(() =>
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
  );
  expect(column.queryByText("Fix login")).not.toBeInTheDocument();
});
