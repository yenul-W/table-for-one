/**
 * The logo: a round table seen from above, one place set (plate, fork, knife) and
 * one chair pulled in. Small sizes drop the cutlery, which smudges below ~24px.
 * Plain SVG with explicit colours so next/og can render it for the app icons too.
 */
export function LogoMark({
  size,
  color = "var(--rose-ink)",
  detail = size >= 24,
  strokeWidth = 1.6,
}: {
  size: number;
  color?: string;
  detail?: boolean;
  strokeWidth?: number;
}) {
  const sw = strokeWidth;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 26 26"
      fill="none"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M6.4 22.2a9.6 9.6 0 0 0 13.2 0" strokeWidth={sw * 1.6} />
      <circle cx="13" cy="11.5" r="8.6" strokeWidth={sw} />
      {detail ? (
        <>
          <circle cx="13" cy="13.6" r="2.3" strokeWidth={sw * 0.8} />
          <path
            d="M9.4 10.6v6.4M8.3 10.6v1.9a1.1 1.1 0 0 0 2.2 0v-1.9M16.6 17v-6.4c1.3.6 1.3 2.6 0 3.4"
            strokeWidth={sw * 0.7}
          />
        </>
      ) : (
        <circle cx="13" cy="14.2" r="2.6" strokeWidth={sw * 0.8} />
      )}
    </svg>
  );
}
