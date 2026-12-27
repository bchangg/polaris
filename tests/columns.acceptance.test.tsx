import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test } from "vitest";
import App from "../src/App";
import { startFakeBackend } from "./fakeBackend";

let backend: ReturnType<typeof startFakeBackend>;

beforeEach(async () => {
  backend = startFakeBackend([{ id: "1", name: "My App", key: "APP" }]);
  backend.create_ticket({ columnId: "1-Backlog", title: "First" });
  backend.create_ticket({ columnId: "1-Backlog", title: "Second" });
  backend.create_ticket({ columnId: "1-Done", title: "Old" });
  render(<App />);
  await screen.findByText("First");
});

function columnNames() {
  return screen.getAllByRole("region").map((column) => column.ariaLabel);
}

function titlesIn(name: string) {
  return within(screen.getByRole("region", { name }))
    .queryAllByRole("listitem")
    .map((card) => card.textContent?.replace(/APP-\d/, ""));
}

async function openColumn(name: string) {
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: `Edit column ${name}` }));
  const dialog = within(screen.getByRole("dialog", { name: "Edit column" }));
  return { user, dialog };
}

test("I can add a column, which goes last", async () => {
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: "Add column" }));
  await user.keyboard("Review{Enter}");

  await screen.findByRole("region", { name: "Review" });
  expect(columnNames()).toEqual([
    "Backlog",
    "To do",
    "In progress",
    "Done",
    "Review",
  ]);
});

test("I can rename a column", async () => {
  const { user, dialog } = await openColumn("To do");
  await user.clear(dialog.getByLabelText("Name"));
  await user.type(dialog.getByLabelText("Name"), "Next{Enter}");

  await screen.findByRole("region", { name: "Next" });
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(columnNames()).toEqual(["Backlog", "Next", "In progress", "Done"]);
});

test("I can move a column left and right, as far as the ends", async () => {
  const { user, dialog } = await openColumn("To do");
  await user.click(dialog.getByRole("button", { name: "Move right" }));
  await waitFor(() =>
    expect(columnNames()).toEqual(["Backlog", "In progress", "To do", "Done"]),
  );
  await user.click(dialog.getByRole("button", { name: "Move left" }));
  await user.click(dialog.getByRole("button", { name: "Move left" }));
  await waitFor(() =>
    expect(columnNames()).toEqual(["To do", "Backlog", "In progress", "Done"]),
  );

  await user.click(dialog.getByRole("button", { name: "Move left" }));
  expect(columnNames()[0]).toBe("To do");
});

test("I can delete an empty column, after confirming", async () => {
  const { user, dialog } = await openColumn("To do");
  await user.click(dialog.getByRole("button", { name: "Delete column" }));
  expect(columnNames()).toHaveLength(4);
  await user.click(dialog.getByRole("button", { name: "Delete To do" }));

  await waitFor(() =>
    expect(columnNames()).toEqual(["Backlog", "In progress", "Done"]),
  );
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("deleting a column asks where its tickets go, and keeps them in order", async () => {
  const { user, dialog } = await openColumn("Backlog");
  await user.click(dialog.getByRole("button", { name: "Delete column" }));
  await user.selectOptions(
    dialog.getByLabelText("Move its 2 tickets to"),
    "Done",
  );
  await user.click(dialog.getByRole("button", { name: "Delete Backlog" }));

  await waitFor(() =>
    expect(titlesIn("Done")).toEqual(["Old", "First", "Second"]),
  );
  expect(columnNames()).toEqual(["To do", "In progress", "Done"]);
});

test("shows why a column can't be changed", async () => {
  backend.rename_column = () => {
    throw "Disk full.";
  };
  const { user, dialog } = await openColumn("To do");
  await user.type(dialog.getByLabelText("Name"), "s{Enter}");

  expect(await dialog.findByRole("alert")).toHaveTextContent("Disk full.");
  expect(dialog.getByLabelText("Name")).toHaveValue("To dos");
});

test("the only column can't be deleted", async () => {
  for (const name of ["To do", "In progress", "Done"]) {
    const { user, dialog } = await openColumn(name);
    await user.click(dialog.getByRole("button", { name: "Delete column" }));
    await user.click(dialog.getByRole("button", { name: `Delete ${name}` }));
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  }

  const { dialog } = await openColumn("Backlog");
  expect(
    dialog.queryByRole("button", { name: "Delete column" }),
  ).not.toBeInTheDocument();
  expect(dialog.getByText("A board needs at least one column.")).toBeVisible();
});
