import { useEffect, useState } from "react";
import * as api from "./boardApi";
import type { Column } from "./column";

/** Loads and changes a project's columns, from left to right. */
export function useColumns(projectId: string) {
  const [columns, setColumns] = useState<Column[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isCurrent = true;
    api.listColumns(projectId).then(
      (loaded) => isCurrent && setColumns(loaded),
      (reason) => isCurrent && setError(String(reason)),
    );
    return () => {
      isCurrent = false;
    };
  }, [projectId]);

  async function change(save: () => Promise<unknown>) {
    await save();
    setColumns(await api.listColumns(projectId));
  }

  return {
    columns,
    error,
    addColumn: (name: string) =>
      change(() => api.createColumn(projectId, name)),
    renameColumn: (id: string, name: string) =>
      change(() => api.renameColumn(id, name)),
    moveColumn: (id: string, index: number) =>
      change(() => api.moveColumn(id, index)),
    removeColumn: (id: string, moveTicketsTo: string | null) =>
      change(() => api.deleteColumn(id, moveTicketsTo)),
  };
}
