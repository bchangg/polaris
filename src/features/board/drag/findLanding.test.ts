import { expect, test } from "vitest";
import type { Ticket } from "../../tickets/ticket";
import { findLanding } from "./findLanding";

const tickets = [
  { id: "a", columnId: "todo" },
  { id: "b", columnId: "todo" },
  { id: "c", columnId: "todo" },
  { id: "x", columnId: "done" },
] as Ticket[];

test.each([
  ["takes the place of a ticket in its own column", "a", "c", false, "todo", 2],
  ["stays put over itself", "b", "b", false, "todo", 1],
  ["stays put over its own column", "b", "todo", false, "todo", 1],
  ["goes above a ticket in another column", "x", "b", false, "todo", 1],
  ["goes below a ticket in another column", "x", "b", true, "todo", 2],
  ["goes into an empty column", "a", "new", false, "new", 0],
  ["goes to the bottom of another column", "x", "todo", false, "todo", 3],
])("%s", (_, id, overId, isBelow, columnId, index) => {
  expect(findLanding(tickets, id, overId, isBelow)).toEqual({
    id,
    columnId,
    index,
  });
});
