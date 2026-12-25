import type { KeyboardCoordinateGetter } from "@dnd-kit/core";

/**
 * Moves a picked-up ticket with the arrow keys: up and down to the next place in
 * its column, and left and right to the next column.
 */
export const ticketKeyboardCoordinates: KeyboardCoordinateGetter = (
  event,
  { currentCoordinates, context },
) => {
  const { over, collisionRect, droppableContainers, droppableRects } = context;
  const step = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[
    event.code
  ];
  if (!step || !over || !collisionRect) return;
  // Otherwise the arrow keys would scroll the board as well.
  event.preventDefault();

  // Set when it is over a ticket, and not when it is over an empty column.
  const place = over.data.current?.sortable;

  if (event.code === "ArrowUp" || event.code === "ArrowDown") {
    const next = droppableRects.get(place?.items[place.index + step]);
    if (!next) return;
    // Lining up the centers makes this the nearest ticket, whatever its height.
    const y = next.top + (next.height - collisionRect.height) / 2;
    return { ...currentCoordinates, y };
  }

  const columns = droppableContainers
    .getEnabled()
    .filter((container) => !container.data.current?.sortable)
    .flatMap(({ id }) => {
      const rect = droppableRects.get(id);
      return rect ? [{ id, left: rect.left }] : [];
    })
    .sort((a, b) => a.left - b.left);
  const current = columns.findIndex(
    ({ id }) => id === (place?.containerId ?? over.id),
  );
  const next = columns[current + step];
  return next && { ...currentCoordinates, x: next.left };
};
