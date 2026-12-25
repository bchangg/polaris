import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import type { Label } from "../labels/label";
import type { Ticket } from "./ticket";
import { TicketCard } from "./TicketCard";

const labels: Label[] = [
  { id: "bug", name: "Bug", color: "red" },
  { id: "idea", name: "Idea", color: "blue" },
];
const ticket: Ticket = {
  id: "1",
  columnId: "backlog",
  number: 12,
  title: "Fix the login page",
  description: "",
  priority: "high",
  labelIds: ["bug"],
};

test("shows the title, number, priority and the ticket's own labels", () => {
  render(<TicketCard ticket={ticket} projectKey="PDA" labels={labels} />);

  for (const text of ["Fix the login page", "PDA-12", "High", "Bug"]) {
    expect(screen.getByText(text)).toBeVisible();
  }
  expect(screen.queryByText("Idea")).not.toBeInTheDocument();
});

test("leaves the priority out when there is none", () => {
  render(
    <TicketCard
      ticket={{ ...ticket, priority: "none" }}
      projectKey="PDA"
      labels={labels}
    />,
  );
  expect(screen.queryByText("None")).not.toBeInTheDocument();
});
