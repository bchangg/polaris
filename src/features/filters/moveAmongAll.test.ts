import { expect, test } from "vitest";
import { moveTicket } from "../tickets/moveTicket";
import type { Ticket } from "../tickets/ticket";
import { moveAmongAll } from "./moveAmongAll";

/** Turns "a B c" into tickets in a column. Capitals are visible, the rest are hidden. */
function column(columnId: string, ids: string) {
  return ids
    .split(" ")
    .filter(Boolean)
    .map((id) => ({ id, columnId }) as Ticket);
}

const isVisible = ({ id }: Ticket) => id === id.toUpperCase();

/** Drops a ticket at a place among the visible ones, and returns the whole column. */
function drop(tickets: Ticket[], id: string, columnId: string, index: number) {
  const move = moveAmongAll(tickets, tickets.filter(isVisible), {
    id,
    columnId,
    index,
  });
  return moveTicket(tickets, move)
    .filter((ticket) => ticket.columnId === columnId)
    .map((ticket) => ticket.id)
    .join(" ");
}

test.each([
  ["just before the visible ticket below it", "X", 0, "a X B c d E f"],
  ["between visible tickets", "X", 1, "a B c d X E f"],
  ["just after the last visible ticket", "X", 2, "a B c d E X f"],
  ["just after the last one when past the end", "X", 99, "a B c d E X f"],
])("lands %s in another column", (_, id, index, expected) => {
  const tickets = [...column("todo", "a B c d E f"), ...column("done", "X")];
  expect(drop(tickets, id, "todo", index)).toBe(expected);
});

test.each([
  ["down, just before the next visible one", "A", 1, "b C d A E f"],
  ["to the bottom", "A", 2, "b C d E A f"],
  ["up", "E", 0, "E A b C d f"],
])("moves %s within its column", (_, id, index, expected) => {
  const tickets = column("todo", "A b C d E f");
  expect(drop(tickets, id, "todo", index)).toBe(expected);
});

test("goes to the bottom of a column where everything is hidden", () => {
  const tickets = [...column("todo", "a b"), ...column("done", "X")];
  expect(drop(tickets, "X", "todo", 0)).toBe("a b X");
});

test("goes into an empty column", () => {
  expect(drop(column("done", "X"), "X", "todo", 0)).toBe("X");
});

test("changes nothing when every ticket is visible", () => {
  const tickets = [...column("todo", "A B C"), ...column("done", "X")];
  for (const index of [0, 1, 2, 3]) {
    const move = { id: "X", columnId: "todo", index };
    expect(moveAmongAll(tickets, tickets, move)).toEqual(move);
  }
});
