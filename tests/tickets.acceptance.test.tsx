import { render, screen, within } from "@testing-library/react";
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
