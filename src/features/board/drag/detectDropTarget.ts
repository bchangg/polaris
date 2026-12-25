import {
  closestCenter,
  type CollisionDetection,
  pointerWithin,
} from "@dnd-kit/core";

/** Finds the column being dragged over, then the nearest ticket in it, if it has any. */
export const detectDropTarget: CollisionDetection = (args) => {
  const columns = args.droppableContainers.filter(
    (container) => !container.data.current?.sortable,
  );
  const inColumns = { ...args, droppableContainers: columns };
  // Between columns, or when there is no pointer, the nearest column will do.
  const [column] = [...pointerWithin(inColumns), ...closestCenter(inColumns)];
  if (!column) return [];

  const tickets = args.droppableContainers.filter(
    (container) => container.data.current?.sortable?.containerId === column.id,
  );
  const nearest = closestCenter({ ...args, droppableContainers: tickets });
  return nearest.length > 0 ? nearest : [column];
};
