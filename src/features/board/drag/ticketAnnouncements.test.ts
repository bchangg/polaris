import type { Active, Over } from "@dnd-kit/core";
import { expect, test } from "vitest";
import type { Ticket } from "../../tickets/ticket";
import { ticketAnnouncements } from "./ticketAnnouncements";

const columns = [
  { id: "todo", name: "To do" },
  { id: "done", name: "Done" },
];
const tickets = [
  { id: "a", columnId: "todo", number: 1, title: "Fix login" },
  { id: "b", columnId: "todo", number: 2, title: "Write help" },
] as Ticket[];
const announcements = ticketAnnouncements(tickets, columns, "APP");

const active = {
  id: "a",
  rect: { current: { initial: null, translated: { top: 0 } } },
} as Active;
const over = (id: string) => ({ id, rect: { top: 0, height: 80 } }) as Over;

test("names the ticket, its column and its place in it", () => {
  expect(announcements.onDragStart({ active })).toBe(
    "Picked up APP-1, Fix login. To do, position 1 of 2.",
  );
  expect(announcements.onDragOver({ active, over: over("b") })).toBe(
    "Moving APP-1, Fix login. To do, position 2 of 2.",
  );
  expect(announcements.onDragOver({ active, over: over("done") })).toBe(
    "Moving APP-1, Fix login. Done, position 1 of 1.",
  );
  expect(announcements.onDragEnd({ active, over: over("b") })).toBe(
    "Dropped APP-1, Fix login. To do, position 2 of 2.",
  );
});

test("says when a move is cancelled", () => {
  expect(announcements.onDragCancel({ active, over: null })).toBe(
    "Cancelled. APP-1, Fix login. It is back where it was.",
  );
});
