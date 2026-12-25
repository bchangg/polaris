/** Suggests a key for a project name: "Project Development App" gives "PDA". */
export function suggestProjectKey(name: string): string {
  const words = name
    .normalize("NFD")
    .replace(/\p{Mark}/gu, "")
    .toUpperCase()
    .split(/[^A-Z0-9]+/)
    .filter(Boolean);

  const key =
    words.length > 1 ? words.map((word) => word[0]).join("") : (words[0] ?? "");

  // A key has to start with a letter.
  return key.replace(/^[0-9]+/, "").slice(0, words.length > 1 ? 10 : 4);
}
