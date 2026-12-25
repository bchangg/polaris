import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import App from "../src/App";
import type { Ticket } from "../src/features/tickets/ticket";
import { startFakeBackend } from "./fakeBackend";
import { startFakeLayout } from "./fakeLayout";

const project = { id: "1", name: "My App", key: "APP" };
let backend: ReturnType<typeof startFakeBackend>;

beforeEach(async () => {
  startFakeLayout();
  backend = startFakeBackend([project]);
  for (const title of ["First", "Second", "Third"]) {
    backend.create_ticket({ columnId: "1-Backlog", title });
  }
  render(<App />);
  await screen.findByText("First");
});

afterEach(() => vi.restoreAllMocks());

function titlesIn(columnName: string) {
  const column = within(screen.getByRole("region", { name: columnName }));
  return column
    .queryAllByRole("listitem")
    .map((card) => card.textContent?.replace(/APP-\d/, ""));
}

function savedTitlesIn(columnName: string) {
  return (backend.list_tickets({}) as Ticket[])
    .filter((ticket) => ticket.columnId === `1-${columnName}`)
    .map((ticket) => ticket.title);
}

/** dnd-kit measures and reacts between events, so each one needs a moment. */
async function settle() {
  await act(() => new Promise((resolve) => setTimeout(resolve, 60)));
}

async function pickUp(title: string, from: [number, number]) {
  const [clientX, clientY] = from;
  const card = screen.getByRole("button", { name: new RegExp(title) });
  fireEvent.pointerDown(card, { clientX, clientY, isPrimary: true, button: 0 });
  await moveTo([clientX + 10, clientY]);
}

async function moveTo([clientX, clientY]: [number, number]) {
  fireEvent.pointerMove(document, { clientX, clientY });
  await settle();
}

async function drop() {
  fireEvent.pointerUp(document);
  await settle();
}

test("I can drag a ticket into an empty column", async () => {
  await pickUp("Second", [100, 190]);
  await moveTo([400, 190]);
  expect(titlesIn("To do")).toEqual(["Second"]);
  await drop();

  expect(titlesIn("Backlog")).toEqual(["First", "Third"]);
  expect(titlesIn("To do")).toEqual(["Second"]);
  expect(savedTitlesIn("Backlog")).toEqual(["First", "Third"]);
  expect(savedTitlesIn("To do")).toEqual(["Second"]);
});

test("I can drag a ticket to another place in its column", async () => {
  await pickUp("First", [100, 90]);
  await moveTo([100, 290]);
  await drop();

  expect(titlesIn("Backlog")).toEqual(["Second", "Third", "First"]);
  expect(savedTitlesIn("Backlog")).toEqual(["Second", "Third", "First"]);
});

test("the ticket goes back, with a message, if its move can't be saved", async () => {
  backend.move_ticket = () => {
    throw "Disk full.";
  };
  await pickUp("First", [100, 90]);
  await moveTo([400, 90]);
  await drop();

  expect(await screen.findByRole("alert")).toHaveTextContent("Disk full.");
  expect(titlesIn("Backlog")).toEqual(["First", "Second", "Third"]);
  expect(titlesIn("To do")).toEqual([]);
});

test("a click that wobbles a little opens the ticket and doesn't move it", async () => {
  const card = screen.getByRole("button", { name: /First/ });
  fireEvent.pointerDown(card, {
    clientX: 100,
    clientY: 90,
    isPrimary: true,
    button: 0,
  });
  await moveTo([102, 91]);
  fireEvent.pointerUp(document);
  fireEvent.click(card);

  expect(screen.getByRole("dialog", { name: "APP-1" })).toBeInTheDocument();
  expect(titlesIn("Backlog")).toEqual(["First", "Second", "Third"]);
});

/** Presses keys one at a time, with a ticket focused. */
async function press(title: string, keys: string[]) {
  const user = userEvent.setup();
  act(() => screen.getByRole("button", { name: new RegExp(title) }).focus());
  for (const key of keys) {
    await user.keyboard(key);
    await settle();
  }
}

test("I can move a ticket down its column with the keyboard", async () => {
  await press("First", ["[Space]", "[ArrowDown]", "[ArrowDown]", "[Space]"]);
  expect(savedTitlesIn("Backlog")).toEqual(["Second", "Third", "First"]);
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("I can move a ticket up its column with the keyboard", async () => {
  await press("Third", ["[Space]", "[ArrowUp]", "[Space]"]);
  expect(savedTitlesIn("Backlog")).toEqual(["First", "Third", "Second"]);
});

test("I can move a ticket across columns with the keyboard, and keep my place", async () => {
  await press("Second", ["[Space]", "[ArrowRight]", "[ArrowRight]"]);
  expect(titlesIn("In progress")).toEqual(["Second"]);
  expect(
    screen.getByText(/Moving APP-2, Second. In progress/),
  ).toBeInTheDocument();
  await userEvent.keyboard("[ArrowLeft]");
  await settle();
  await userEvent.keyboard("[Space]");
  await settle();

  expect(savedTitlesIn("To do")).toEqual(["Second"]);
  expect(screen.getByRole("button", { name: /Second/ })).toHaveFocus();
});

test("Escape puts the ticket back", async () => {
  await press("First", ["[Space]", "[ArrowRight]", "[Escape]"]);
  expect(titlesIn("Backlog")).toEqual(["First", "Second", "Third"]);
  expect(savedTitlesIn("To do")).toEqual([]);
});

test("Enter opens a ticket", async () => {
  await press("First", ["[Enter]"]);
  expect(screen.getByRole("dialog", { name: "APP-1" })).toBeInTheDocument();
});
