import { useId } from "react";

/**
 * A ring of text turning slowly around a small vortex glyph turning the other way. Used
 * by the first-visit intro and again at the end of the page. Purely decorative: the label
 * repeats words that are already on the page, so it is hidden from assistive tech.
 *
 * Takes its colour from the surrounding text colour.
 */
export default function SpinMark({
  label,
  className = "",
}: {
  /** Set in capitals around the ring; stretched to fill exactly one lap. */
  label: string;
  className?: string;
}) {
  const pathId = useId();

  return (
    <div aria-hidden className={`relative aspect-square ${className}`}>
      <svg
        viewBox="0 0 200 200"
        className="spin-slow absolute inset-0 h-full w-full"
      >
        <defs>
          <path
            id={pathId}
            d="M100,100 m-82,0 a82,82 0 1,1 164,0 a82,82 0 1,1 -164,0"
          />
        </defs>
        <circle
          cx="100"
          cy="100"
          r="98"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.4"
        />
        <text
          fill="currentColor"
          fontSize="10.5"
          className="font-mono uppercase"
        >
          <textPath href={`#${pathId}`} textLength="508" lengthAdjust="spacing">
            {label}
          </textPath>
        </text>
      </svg>
      {/* The glyph: two rings of arc strokes, an echo of the hero's vortex. */}
      <svg
        viewBox="0 0 200 200"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        className="spin-fast absolute left-[22%] top-[22%] h-[56%] w-[56%]"
      >
        {[0, 120, 240].map((turn) => (
          <g key={turn} transform={`rotate(${turn} 100 100)`}>
            <path d="M100 18 A82 82 0 0 1 171 59" strokeWidth="13" />
            <path
              d="M100 58 A42 42 0 0 1 136.4 79"
              strokeWidth="13"
              transform="rotate(64 100 100)"
            />
          </g>
        ))}
        <circle cx="100" cy="100" r="9" fill="currentColor" stroke="none" />
      </svg>
    </div>
  );
}
