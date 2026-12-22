// A gap in the layout that belongs to the particle field. The field finds this element by
// its data-field-anchor attribute and fits the named shape inside it (see MorphScene), so
// where this sits and how big it is decides where the shape sits and how big it is.
//
// The corner marks are the only thing drawn in the DOM: they frame the shape the way a
// viewfinder would, and show where it will land before it arrives.

export type FieldShape = "vortex" | "frame" | "grid" | "network" | "globe" | "eye";

const CORNERS = [
  "left-0 top-0 border-l border-t",
  "right-0 top-0 border-r border-t",
  "bottom-0 left-0 border-b border-l",
  "bottom-0 right-0 border-b border-r",
];

export default function FieldSlot({
  shape,
  className = "",
  corners = true,
}: {
  shape: FieldShape;
  className?: string;
  /** Without corners the slot draws nothing and sets no position, so it can be laid over content. */
  corners?: boolean;
}) {
  return (
    <div
      data-field-anchor={shape}
      aria-hidden
      className={`pointer-events-none ${corners ? "relative" : ""} ${className}`}
    >
      {corners &&
        CORNERS.map((corner) => (
          <span
            key={corner}
            className={`absolute h-3 w-3 border-foreground/25 ${corner}`}
          />
        ))}
    </div>
  );
}
