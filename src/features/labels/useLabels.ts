import { useEffect, useState } from "react";
import type { Label } from "./label";
import { createLabel, listLabels } from "./labelsApi";

/** Loads a project's labels, in alphabetical order. */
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

  return { labels, error, addLabel };
}
