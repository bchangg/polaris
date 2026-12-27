import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import App from "../src/App";
import type { Ticket } from "../src/features/tickets/ticket";
import { startFakeBackend } from "./fakeBackend";
import { startFakeLayout } from "./fakeLayout";

let backend: ReturnType<typeof startFakeBackend>;

beforeEach(async () => {
  startFakeLayout();
  backend = startFakeBackend([{ id: "1", name: "My App", key: "APP" }]);
  backend.create_label({ name: "Bug" });
  backend.create_label({ name: "Idea" });
  const add = (title: string, changes: Partial<Ticket>) => {
    const { id } = backend.create_ticket({
      columnId: "1-Backlog",
      title,
    }) as Ticket;
    backend.update_ticket({ id, changes });
  };
  add("Fix login", { labelIds: ["label-Bug"], priority: "high" });
  add("Write help", { description: "For the login page" });
  add("Dark mode", { labelIds: ["label-Idea"] });
  add("Fix logout", { labelIds: ["label-Bug"] });
  render(<App />);
  await screen.findByText("Fix login");
});

afterEach(() => vi.restoreAllMocks());

const search = () => screen.getByRole("searchbox", { name: "Search tickets" });

function titlesIn(name: string) {
  return within(screen.getByRole("region", { name }))
    .queryAllByRole("listitem")
    .map((card) => card.querySelector(".ticket-card-title")?.textContent);
}

test("I can search, filter by label and priority, and clear it all at once", async () => {
  const user = userEvent.setup();
  await user.type(search(), "LOGIN");
  expect(titlesIn("Backlog")).toEqual(["Fix login", "Write help"]);
  expect(screen.getByText("2 of 4 tickets match")).toBeVisible();

  await user.click(screen.getByRole("checkbox", { name: "Bug" }));
  expect(titlesIn("Backlog")).toEqual(["Fix login"]);
  await user.clear(search());
  await user.click(screen.getByRole("checkbox", { name: "Idea" }));
  expect(titlesIn("Backlog")).toEqual(["Fix login", "Dark mode", "Fix logout"]);
  await user.selectOptions(screen.getByLabelText("Priority"), "High");
  expect(titlesIn("Backlog")).toEqual(["Fix login"]);

  await user.click(screen.getByRole("button", { name: "Clear filters" }));
  expect(titlesIn("Backlog")).toHaveLength(4);
  expect(search()).toHaveFocus();
  expect(
    screen.queryByRole("button", { name: "Clear filters" }),
  ).not.toBeInTheDocument();
});

test("I am told when nothing matches", async () => {
  await userEvent.type(search(), "APP-9");
  expect(screen.getByText("No tickets match")).toBeVisible();
});

test("a new ticket that the filter hides doesn't just vanish", async () => {
  const user = userEvent.setup();
  await user.type(search(), "login");
  const column = within(screen.getByRole("region", { name: "To do" }));
  await user.click(column.getByRole("button", { name: "Add ticket" }));
  await user.keyboard("Something else{Enter}");

  expect(
    await screen.findByText("APP-5 was added, but the filters hide it."),
  ).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Clear filters" }));
  expect(titlesIn("To do")).toEqual(["Something else"]);
  expect(screen.queryByText(/the filters hide it/)).not.toBeInTheDocument();
});

test("moving a ticket while filtering leaves the hidden ones in order", async () => {
  const user = userEvent.setup();
  await user.type(search(), "fix");
  expect(titlesIn("Backlog")).toEqual(["Fix login", "Fix logout"]);

  act(() => screen.getByRole("button", { name: /Fix logout/ }).focus());
  for (const key of ["[Space]", "[ArrowUp]", "[Space]"]) {
    await user.keyboard(key);
    await act(() => new Promise((resolve) => setTimeout(resolve, 60)));
  }
  expect(titlesIn("Backlog")).toEqual(["Fix logout", "Fix login"]);

  await user.click(screen.getByRole("button", { name: "Clear filters" }));
  const expected = ["Fix logout", "Fix login", "Write help", "Dark mode"];
  expect(titlesIn("Backlog")).toEqual(expected);
  const saved = backend.list_tickets({}) as Ticket[];
  expect(saved.map((ticket) => ticket.title)).toEqual(expected);
});
