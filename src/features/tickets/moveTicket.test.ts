import { expect, test } from "vitest";
import { moveTicket } from "./moveTicket";
import type { Ticket } from "./ticket";

function ticket(id: string, columnId: string): Ticket {
  return {
    id,
    columnId,
    number: 1,
    title: id,
    description: "",
    priority: "none",
    labelIds: [],
  };
}

const tickets = [
  ticket("a", "todo"),
  ticket("x", "done"),
  ticket("b", "todo"),
  ticket("c", "todo"),
];

function idsIn(columnId: string, all: Ticket[]) {
  return all.filter((one) => one.columnId === columnId).map((one) => one.id);
}

test.each([
  ["down", "a", 1, ["b", "a", "c"]],
  ["to the bottom", "a", 2, ["b", "c", "a"]],
  ["up", "c", 0, ["c", "a", "b"]],
  ["nowhere", "b", 1, ["a", "b", "c"]],
])("moves a ticket %s within its column", (_, id, index, expected) => {
  const moved = moveTicket(tickets, { id, columnId: "todo", index });
  expect(idsIn("todo", moved)).toEqual(expected);
  expect(idsIn("done", moved)).toEqual(["x"]);
});

test.each([
  [0, ["x", "a", "b", "c"]],
  [2, ["a", "b", "x", "c"]],
  [99, ["a", "b", "c", "x"]],
])("moves a ticket to place %i of another column", (index, expected) => {
  const moved = moveTicket(tickets, { id: "x", columnId: "todo", index });
  expect(idsIn("todo", moved)).toEqual(expected);
  expect(idsIn("done", moved)).toEqual([]);
});

test("moves a ticket into an empty column", () => {
  const moved = moveTicket(tickets, { id: "b", columnId: "new", index: 0 });
  expect(idsIn("new", moved)).toEqual(["b"]);
  expect(idsIn("todo", moved)).toEqual(["a", "c"]);
});

test("changes nothing when the ticket has gone", () => {
  const move = { id: "gone", columnId: "todo", index: 0 };
  expect(moveTicket(tickets, move)).toEqual(tickets);
});
