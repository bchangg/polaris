import { mockIPC } from "@tauri-apps/api/mocks";
import type { Column } from "../src/features/board/column";
import type { Label } from "../src/features/labels/label";
import type { Project } from "../src/features/projects/project";
import { moveTicket } from "../src/features/tickets/moveTicket";
import type { Ticket } from "../src/features/tickets/ticket";

/**
 * Answers the app's commands from memory, in place of Rust. The real rules, such
 * as validation and the starting columns, are tested in `src-tauri`. It keeps one
 * list of tickets and labels, so use it with one project at a time for those.
 *
 * Returns the commands, so that a test can call one or replace it with a failure.
 */
export function startFakeBackend(existing: Project[] = []) {
  const projects = [...existing];
  const labels: Label[] = [];
  let tickets: Ticket[] = [];
  let nextNumber = 1;

  // Each command takes its own input, so there is no one type for it.
  const commands: Record<string, (input: any) => unknown> = {
    list_projects: () => [...projects],
    create_project: ({ name, key }) => {
      const project = { id: `project-${key}`, name, key };
      projects.push(project);
      return project;
    },

    list_columns: ({ projectId }) =>
      ["Backlog", "To do", "In progress", "Done"].map(
        (name): Column => ({ id: `${projectId}-${name}`, name }),
      ),

    list_labels: () => [...labels],
    create_label: ({ name }) => {
      const label: Label = { id: `label-${name}`, name, color: "blue" };
      labels.push(label);
      return label;
    },

    list_tickets: () => [...tickets],
    create_ticket: ({ columnId, title }) => {
      const number = nextNumber++;
      const ticket: Ticket = {
        id: `ticket-${number}`,
        columnId,
        number,
        title,
        description: "",
        priority: "none",
        labelIds: [],
      };
      tickets.push(ticket);
      return ticket;
    },
    update_ticket: ({ id, changes }) => {
      tickets = tickets.map((ticket) =>
        ticket.id === id ? { ...ticket, ...changes } : ticket,
      );
      return tickets.find((ticket) => ticket.id === id);
    },
    move_ticket: (move) => {
      tickets = moveTicket(tickets, move);
    },
    delete_ticket: ({ id }) => {
      tickets = tickets.filter((ticket) => ticket.id !== id);
    },
  };

  mockIPC((command, input) => {
    const answer = commands[command];
    if (!answer) throw new Error(`Unexpected command: ${command}`);
    return answer(input);
  });
  return commands;
}
