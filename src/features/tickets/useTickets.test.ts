import { mockIPC } from "@tauri-apps/api/mocks";
import { act, renderHook, waitFor } from "@testing-library/react";
import { expect, test } from "vitest";
import type { Ticket } from "./ticket";
import { useTickets } from "./useTickets";

const tickets = ["a", "b", "c"].map((id, index): Ticket => ({
  id,
  columnId: "todo",
  number: index + 1,
  title: id,
  description: "",
  priority: "none",
  labelIds: [],
}));

/** Loads the tickets, and leaves each later command waiting for the test to answer it. */
async function loadTickets() {
  const waiting: {
    command: string;
    succeed: (answer?: unknown) => void;
    fail: (message: string) => void;
  }[] = [];
  mockIPC((command) => {
    if (command === "list_tickets") return tickets;
    return new Promise((succeed, fail) =>
      waiting.push({ command, succeed, fail }),
    );
  });
  const { result } = renderHook(() => useTickets("1"));
  await waitFor(() => expect(result.current.tickets).toHaveLength(3));
  const order = () =>
    result.current.tickets.map((ticket) => ticket.id).join("");
  return { result, waiting, order };
}

test("shows a move before it is saved", async () => {
  const { result, waiting, order } = await loadTickets();

  act(
    () =>
      void result.current.moveTicket({ id: "a", columnId: "todo", index: 2 }),
  );
  expect(order()).toBe("bca");

  await waitFor(() => expect(waiting).toHaveLength(1));
  await act(async () => waiting[0].succeed());
  expect(order()).toBe("bca");
  expect(result.current.moveError).toBeNull();
});

test("puts the ticket back and says why when a move can't be saved", async () => {
  const { result, waiting, order } = await loadTickets();

  act(
    () =>
      void result.current.moveTicket({ id: "a", columnId: "todo", index: 2 }),
  );
  await waitFor(() => expect(waiting).toHaveLength(1));
  await act(async () => waiting[0].fail("Disk full."));

  expect(order()).toBe("abc");
  expect(result.current.moveError).toContain("Disk full.");
});

test("saves quick moves one at a time, in the order they were made", async () => {
  const { result, waiting, order } = await loadTickets();

  act(() => {
    void result.current.moveTicket({ id: "a", columnId: "todo", index: 2 });
    void result.current.moveTicket({ id: "b", columnId: "todo", index: 1 });
  });
  expect(order()).toBe("cba");
  await waitFor(() => expect(waiting).toHaveLength(1));

  await act(async () => waiting[0].succeed());
  expect(order()).toBe("cba");
  await waitFor(() => expect(waiting).toHaveLength(2));
  await act(async () => waiting[1].succeed());
  expect(order()).toBe("cba");
});

test("keeps a later move when an earlier one fails", async () => {
  const { result, waiting, order } = await loadTickets();

  act(() => {
    void result.current.moveTicket({ id: "a", columnId: "todo", index: 2 });
    void result.current.moveTicket({ id: "c", columnId: "todo", index: 0 });
  });
  await waitFor(() => expect(waiting).toHaveLength(1));
  await act(async () => waiting[0].fail("Disk full."));
  expect(order()).toBe("cab");

  await waitFor(() => expect(waiting).toHaveLength(2));
  await act(async () => waiting[1].succeed());
  expect(order()).toBe("cab");
  expect(result.current.moveError).toContain("Disk full.");
});

test("a ticket saved during a move stays where it was moved to", async () => {
  const { result, waiting } = await loadTickets();

  act(() => {
    void result.current.moveTicket({ id: "a", columnId: "done", index: 0 });
    void result.current.saveTicket("a", { ...tickets[0], title: "New" });
  });
  await waitFor(() => expect(waiting).toHaveLength(1));
  expect(waiting[0].command).toBe("move_ticket");
  await act(async () => waiting[0].succeed());
  await waitFor(() => expect(waiting).toHaveLength(2));
  await act(async () =>
    waiting[1].succeed({ ...tickets[0], columnId: "done", title: "New" }),
  );

  expect(
    result.current.tickets.find((ticket) => ticket.id === "a"),
  ).toMatchObject({ columnId: "done", title: "New" });
});
