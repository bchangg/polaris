import { useEffect, useState } from "react";
import { listColumns } from "./boardApi";
import type { Column } from "./column";

/** Loads a project's columns, from left to right. */
export function useColumns(projectId: string) {
  const [columns, setColumns] = useState<Column[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isCurrent = true;
    listColumns(projectId).then(
      (loaded) => isCurrent && setColumns(loaded),
      (reason) => isCurrent && setError(String(reason)),
    );
    return () => {
      isCurrent = false;
    };
  }, [projectId]);

  return { columns, error };
}
