import { expect, test } from "vitest";
import { suggestProjectKey } from "./suggestProjectKey";

test.each([
  ["Project Development App", "PDA"],
  ["project_development_app", "PDA"],
  ["Spendable", "SPEN"],
  ["Été", "ETE"],
  ["2048 Puzzle Game", "PG"],
  ["", ""],
  ["!!!", ""],
])("suggests a key for %j", (name, key) => {
  expect(suggestProjectKey(name)).toBe(key);
});
