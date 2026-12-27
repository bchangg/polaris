import { useEffect, useState } from "react";
import type { Label } from "./label";
import { createLabel, deleteLabel, listLabels, renameLabel } from "./labelsApi";

/** Loads and changes a project's labels, in alphabetical order. */
export function useLabels(projectId: string) {
  const [labels, setLabels] = useState<Label[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isCurrent = true;
    listLabels(projectId).then(
      (loaded) => isCurrent && setLabels(loaded),
      (reason) => isCurrent && setError(String(reason)),
    );
    return () => {
      isCurrent = false;
    };
  }, [projectId]);

  async function addLabel(name: string): Promise<Label> {
    const label = await createLabel(projectId, name);
    setLabels(await listLabels(projectId));
    return label;
  }

  async function renameLabelTo(id: string, name: string) {
    await renameLabel(id, name);
    setLabels(await listLabels(projectId));
  }

  async function removeLabel(id: string) {
    await deleteLabel(id);
    setLabels(await listLabels(projectId));
  }

  return { labels, error, addLabel, renameLabel: renameLabelTo, removeLabel };
}
