import { vi } from "vitest";

/**
 * jsdom has no layout, so every element is at 0, 0 with no size. This lays the
 * board out in columns 300 wide, each with a ticket every 100 from 50 down.
 */
export function startFakeLayout() {
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(
    function (this: Element) {
      const column = this.closest("section");
      if (column) {
        const x = 300 * indexInParent(column);
        const ticket = this.closest("li");
        return ticket
          ? new DOMRect(x, 50 + 100 * indexInParent(ticket), 280, 80)
          : new DOMRect(x, 0, 280, 800);
      }
      // The copy of the ticket that follows the pointer.
      const floating = this.closest<HTMLElement>('[style*="fixed"]');
      if (floating) {
        const { left, top, width, height } = floating.style;
        const [x, y, w, h] = [left, top, width, height].map(parseFloat);
        return new DOMRect(x, y, w, h);
      }
      return new DOMRect();
    },
  );
}

function indexInParent(element: Element) {
  return [...element.parentElement!.children].indexOf(element);
}
