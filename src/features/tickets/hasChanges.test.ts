import { expect, test } from "vitest";
import { hasChanges } from "./hasChanges";
import type { Ticket, TicketChanges } from "./ticket";

const ticket: Ticket = {
  id: "1",
  columnId: "backlog",
  number: 1,
  title: "Title",
  description: "Details",
  priority: "low",
  labelIds: ["a", "b"],
};

test.each<[string, Partial<TicketChanges>, boolean]>([
  ["nothing", {}, false],
  ["the title", { title: "New" }, true],
  ["the description", { description: "" }, true],
  ["the priority", { priority: "high" }, true],
  ["which labels it has", { labelIds: ["a", "c"] }, true],
  ["how many labels it has", { labelIds: ["a"] }, true],
  ["only the order of its labels", { labelIds: ["b", "a"] }, false],
])("when the draft changes %s", (_, change, expected) => {
  expect(hasChanges(ticket, { ...ticket, ...change })).toBe(expected);
});
