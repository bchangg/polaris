import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { NewProjectForm } from "./NewProjectForm";

test("the suggested key follows the name until you type your own", async () => {
  const user = userEvent.setup();
  render(<NewProjectForm onCreate={vi.fn()} />);
  const name = screen.getByLabelText("Name");
  const key = screen.getByLabelText("Key");

  await user.type(name, "Side Project");
  expect(key).toHaveValue("SP");

  await user.clear(key);
  await user.type(key, "mine");
  await user.type(name, " Two");
  expect(key).toHaveValue("MINE");
});

test("shows why a project was refused and lets you try again", async () => {
  const user = userEvent.setup();
  const onCreate = vi
    .fn()
    .mockRejectedValue("Another project already uses the key SP.");
  render(<NewProjectForm onCreate={onCreate} />);

  await user.type(screen.getByLabelText("Name"), "Side Project{Enter}");

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Another project already uses the key SP.",
  );
  expect(screen.getByRole("button", { name: "Create project" })).toBeEnabled();
});
