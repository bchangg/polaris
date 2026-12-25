import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import type { Label } from "./label";
import { LabelPicker } from "./LabelPicker";

const bug: Label = { id: "bug", name: "Bug", color: "red" };
const idea: Label = { id: "idea", name: "Idea", color: "blue" };

test("ticks and unticks labels", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(
    <LabelPicker
      labels={[bug, idea]}
      selectedIds={["bug"]}
      onChange={onChange}
      onCreate={vi.fn()}
    />,
  );

  await user.click(screen.getByRole("checkbox", { name: "Idea" }));
  expect(onChange).toHaveBeenLastCalledWith(["bug", "idea"]);
  await user.click(screen.getByRole("checkbox", { name: "Bug" }));
  expect(onChange).toHaveBeenLastCalledWith([]);
});

test("Enter adds and ticks a new label without submitting the form around it", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  const onSubmit = vi.fn();
  render(
    <form onSubmit={onSubmit}>
      <LabelPicker
        labels={[]}
        selectedIds={[]}
        onChange={onChange}
        onCreate={async () => bug}
      />
      <button type="submit">Save</button>
    </form>,
  );

  await user.type(screen.getByLabelText("New label"), "Bug{Enter}");

  expect(onChange).toHaveBeenCalledWith(["bug"]);
  expect(onSubmit).not.toHaveBeenCalled();
});

test("shows why a label was refused", async () => {
  render(
    <LabelPicker
      labels={[]}
      selectedIds={[]}
      onChange={vi.fn()}
      onCreate={() => Promise.reject("Give the label a name.")}
    />,
  );

  fireEvent.click(screen.getByRole("button", { name: "Add label" }));

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Give the label a name.",
  );
});
