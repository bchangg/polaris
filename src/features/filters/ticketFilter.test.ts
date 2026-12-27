import { expect, test } from "vitest";
import type { Ticket } from "../tickets/ticket";
import { isFiltering, matchesFilter, NO_FILTER } from "./ticketFilter";

const ticket: Ticket = {
  id: "1",
  columnId: "todo",
  number: 12,
  title: "Fix the Login page",
  description: "It shows a **blank** screen",
  priority: "high",
  labelIds: ["bug", "web"],
};

test.each([
  ["login", true],
  ["BLANK", true],
  ["  fix the ", true],
  ["12", true],
  ["pda-12", true],
  ["#12", false],
  ["13", false],
  ["logout", false],
])("searching for %s: %s", (text, expected) => {
  expect(matchesFilter(ticket, { ...NO_FILTER, text }, "PDA")).toBe(expected);
});

test("a ticket needs only one of the chosen labels", () => {
  const withLabels = (labelIds: string[]) =>
    matchesFilter(ticket, { ...NO_FILTER, labelIds }, "PDA");
  expect(withLabels(["bug", "idea"])).toBe(true);
  expect(withLabels(["idea"])).toBe(false);
});

test("every part of the filter has to match", () => {
  const filter = {
    text: "login",
    labelIds: ["bug"],
    priority: "high",
  } as const;
  const matches = (change: object) =>
    matchesFilter(
      ticket,
      { ...filter, labelIds: [...filter.labelIds], ...change },
      "PDA",
    );
  expect(matches({})).toBe(true);
  expect(matches({ priority: "low" })).toBe(false);
  expect(matches({ text: "logout" })).toBe(false);
  expect(matches({ labelIds: ["idea"] })).toBe(false);
});

test("knows when nothing is being filtered", () => {
  expect(isFiltering(NO_FILTER)).toBe(false);
  expect(isFiltering({ ...NO_FILTER, text: "  " })).toBe(false);
  expect(isFiltering({ ...NO_FILTER, text: "a" })).toBe(true);
  expect(isFiltering({ ...NO_FILTER, priority: "none" })).toBe(true);
  expect(isFiltering({ ...NO_FILTER, labelIds: ["bug"] })).toBe(true);
});
