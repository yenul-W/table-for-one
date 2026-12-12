import { stools } from "@table-for-one/core";

/** Solo score as a row of five counter stools. */
export function Stools({
  score,
  size = 14,
}: {
  score: number | null;
  size?: number;
}) {
  const filled = stools(score);
  const label = filled
    ? `Solo rating ${filled} of 5`
    : "Not rated for solo dining yet";
  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      className="inline-flex items-end gap-[3px]"
    >
      {Array.from({ length: 5 }, (_, i) => (
        <svg
          key={i}
          width={size}
          height={size}
          viewBox="0 0 16 16"
          aria-hidden
          className={i < filled ? "text-tomato" : "text-rule"}
        >
          {/* seat, legs and footrest */}
          <rect
            x="2.5"
            y="1.5"
            width="11"
            height="3"
            rx="1.5"
            fill="currentColor"
          />
          <path
            d="M5 4.5 3.5 15M11 4.5l1.5 10.5M4.4 10.5h7.2"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      ))}
    </span>
  );
}
