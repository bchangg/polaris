import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import App from "../src/App";
import { startFakeBackend } from "./fakeBackend";

const apple = { id: "1", name: "Apple", key: "APL" };
const mango = { id: "2", name: "Mango", key: "MAN" };

test("on first launch, I can create a project and see its empty board", async () => {
  const user = userEvent.setup();
  startFakeBackend();
  render(<App />);

  await user.type(await screen.findByLabelText("Name"), "My New App");
  await user.click(screen.getByRole("button", { name: "Create project" }));

  expect(
    await screen.findByRole("heading", { name: "My New App" }),
  ).toBeVisible();
  const columns = await screen.findAllByRole("region");
  expect(columns.map((column) => column.textContent)).toEqual([
    "Backlog",
    "To do",
    "In progress",
    "Done",
  ]);
});

test("I can switch between projects in the sidebar", async () => {
  const user = userEvent.setup();
  startFakeBackend([apple, mango]);
  render(<App />);
  expect(await screen.findByRole("heading", { name: "Apple" })).toBeVisible();

  const sidebar = within(screen.getByRole("navigation"));
  await user.click(sidebar.getByRole("button", { name: "Mango" }));

  expect(screen.getByRole("heading", { name: "Mango" })).toBeVisible();
  expect(sidebar.getByRole("button", { name: "Mango" })).toHaveAttribute(
    "aria-current",
    "page",
  );
});

test("I can back out of creating another project", async () => {
  const user = userEvent.setup();
  startFakeBackend([apple]);
  render(<App />);

  await user.click(await screen.findByRole("button", { name: "New project" }));
  expect(screen.getByRole("heading", { name: "New project" })).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Cancel" }));

  expect(screen.getByRole("heading", { name: "Apple" })).toBeVisible();
});
