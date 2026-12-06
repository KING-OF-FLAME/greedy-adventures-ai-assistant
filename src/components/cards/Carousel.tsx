import type { ReactNode } from "react";

// Horizontal row that scrolls and snaps; lets cards run past the panel edge.
export function Carousel({ children, label }: { children: ReactNode; label: string }) {
  return (
    <ul
      aria-label={label}
      className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 pb-1"
    >
      {children}
    </ul>
  );
}
