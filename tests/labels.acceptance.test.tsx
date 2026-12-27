import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test } from "vitest";
import App from "../src/App";
import type { Ticket } from "../src/features/tickets/ticket";
import { startFakeBackend } from "./fakeBackend";

let backend: ReturnType<typeof startFakeBackend>;

beforeEach(async () => {
  backend = startFakeBackend([{ id: "1", name: "My App", key: "APP" }]);
  backend.create_label({ name: "Bug" });
  backend.create_label({ name: "Idea" });
  for (const title of ["Fix login", "Fix logout", "Dark mode"]) {
    const { id } = backend.create_ticket({
      columnId: "1-Backlog",
      title,
    }) as Ticket;
    const labelIds = title.startsWith("Fix") ? ["label-Bug"] : [];
    backend.update_ticket({ id, changes: { labelIds } });
  }
  render(<App />);
  await screen.findByText("Fix login");
});

async function manageLabels() {
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: "Manage labels" }));
  const dialog = within(screen.getByRole("dialog", { name: "Manage labels" }));
  return { user, dialog };
}

const card = (title: string) =>
  screen.getByRole("button", { name: new RegExp(title) });

test("I can rename a label, and its tickets show the new name", async () => {
  const { user, dialog } = await manageLabels();
  await user.clear(dialog.getByLabelText("Name of Bug"));
  await user.type(
    dialog.getByRole("textbox", { name: "Name of Bug" }),
    "Defect{Enter}",
  );

  await dialog.findByLabelText("Name of Defect");
  await user.click(dialog.getByRole("button", { name: "Close" }));
  expect(card("Fix login")).toHaveTextContent("Defect");
  expect(screen.getByRole("checkbox", { name: "Defect" })).toBeInTheDocument();
});

test("shows why a new name was refused", async () => {
  backend.rename_label = () => {
    throw "This project already has a label called Idea.";
  };
  const { user, dialog } = await manageLabels();
  await user.type(dialog.getByLabelText("Name of Bug"), "s{Enter}");

  expect(await dialog.findByRole("alert")).toHaveTextContent(
    "This project already has a label called Idea.",
  );
  expect(dialog.getByLabelText("Name of Bug")).toHaveValue("Bugs");
});

test("I can delete a label, knowing how many tickets use it", async () => {
  const { user, dialog } = await manageLabels();
  await user.click(dialog.getByRole("button", { name: "Delete Bug" }));
  const prompt = within(
    dialog.getByRole("group", {
      name: /Delete the label Bug\? 2 tickets use it/,
    }),
  );
  expect(card("Fix login")).toHaveTextContent("Bug");
  await user.click(prompt.getByRole("button", { name: "Delete label" }));

  await waitFor(() =>
    expect(dialog.queryByLabelText("Name of Bug")).not.toBeInTheDocument(),
  );
  await user.click(dialog.getByRole("button", { name: "Close" }));
  expect(card("Fix login")).not.toHaveTextContent("Bug");
  expect(card("Fix logout")).toBeInTheDocument();
  await user.click(card("Fix login"));
  expect(
    within(screen.getByRole("dialog")).queryByRole("checkbox", { name: "Bug" }),
  ).not.toBeInTheDocument();
});

test("deleting a label that is being filtered by shows every ticket again", async () => {
  await userEvent.click(screen.getByRole("checkbox", { name: "Bug" }));
  expect(screen.queryByText("Dark mode")).not.toBeInTheDocument();

  const { user, dialog } = await manageLabels();
  await user.click(dialog.getByRole("button", { name: "Delete Bug" }));
  await user.click(dialog.getByRole("button", { name: "Delete label" }));

  expect(await screen.findByText("Dark mode")).toBeInTheDocument();
  expect(screen.queryByText(/tickets match/)).not.toBeInTheDocument();
});
