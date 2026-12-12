import type { Chain, ChainIcon } from "@table-for-one/core";
import Image from "next/image";

/**
 * A chain's logo on a white square, or (where Commons has no logo) a drawn badge in
 * the site's line style on the chain's soft tint. Decorative: the name is always
 * written next to it.
 */
export function ChainMark({
  chain,
  size = 40,
}: {
  chain: Chain;
  size?: number;
}) {
  const pad = Math.round(size * 0.14);
  return (
    <span
      aria-hidden
      className="flex shrink-0 items-center justify-center rounded-soft border border-line"
      style={{
        width: size,
        height: size,
        background: chain.tile,
        padding: pad,
      }}
    >
      {chain.logo ? (
        <Image
          src={chain.logo.file}
          alt=""
          width={size - pad * 2}
          height={size - pad * 2}
          unoptimized
          className="h-full w-full object-contain"
        />
      ) : (
        <svg
          viewBox="0 0 24 24"
          width={size - pad * 2}
          height={size - pad * 2}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-ink"
        >
          {ICONS[chain.icon!]}
        </svg>
      )}
    </span>
  );
}

const ICONS: Record<ChainIcon, React.ReactNode> = {
  burger: (
    <>
      <path d="M4 11a8 6 0 0 1 16 0Z" />
      <path d="M3.5 14.25h17" />
      <path d="M5 17h14v.5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2Z" />
      <path d="M9 8h.01M12 7h.01M15 8h.01" />
    </>
  ),
  chicken: (
    // Drumstick: round meat top right, bone to the bottom left with two knobs.
    <>
      <path d="M14.5 3c3.6 0 6.5 2.9 6.5 6.5 0 2.4-1.3 4.4-3.3 5.5-1.6.9-3.6 1-5.2.4l-1-.4L8.6 17.9l-2.5-2.5 2.9-2.9-.4-1c-.6-1.6-.5-3.6.4-5.2C10.1 4.3 12.1 3 14.5 3Z" />
      <circle cx="4.6" cy="16.6" r="1.6" />
      <circle cx="7.4" cy="19.4" r="1.6" />
    </>
  ),
  burrito: (
    // Lying on its side: open end showing the filling, wrap folds across the body.
    <>
      <path d="M6 8.5h11a3.5 3.5 0 0 1 0 7H6" />
      <ellipse cx="6" cy="12" rx="2.25" ry="3.5" />
      <path d="M5.4 11h.01M6.6 12.5h.01M5.6 13.6h.01" />
      <path d="m11 8.5 2 7M15 8.5l1.6 6.9" />
    </>
  ),
  "bubble-tea": (
    <>
      <path d="M6 8h12" />
      <path d="M7 8l1.3 12h7.4L17 8" />
      <path d="m13 8 2-5.5" />
      <path d="M10 17h.01M12 18h.01M14 17h.01M11 15.5h.01M13 15.5h.01" />
    </>
  ),
  coffee: (
    <>
      <path d="M5 9h11v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4Z" />
      <path d="M16 10.5h1.25a2 2 0 0 1 0 4H16" />
      <path d="M9 3.5v2.5M12.5 3.5v2.5" />
      <path d="M4 21h13" />
    </>
  ),
  pizza: (
    <>
      <path d="M3.5 6.5c5.5-2.7 11.5-2.7 17 0L12 21Z" />
      <path d="M5.2 9.2c4.3-1.9 9.3-1.9 13.6 0" />
      <path d="M10 12h.01M14 12.5h.01M12 16h.01" />
    </>
  ),
  donut: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="3" />
      <path d="m8 7.5.7.5M15.5 6.8l-.4.8M17.5 12.5l-.8.3M7 14.5l.8-.2M14 17.3l-.3-.8" />
    </>
  ),
  juice: (
    <>
      <path d="M6.5 7.5h11" />
      <path d="M7.5 7.5 9 21h6l1.5-13.5" />
      <path d="m12 7.5 1-5h3" />
      <path d="M8.2 12.5h7.6" />
    </>
  ),
  bread: (
    // Loaf from the side, with scored top.
    <>
      <path d="M4 12.5a8 5.5 0 0 1 16 0v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1Z" />
      <path d="m8.5 9.8 1.4 2.4M12 9l1.4 2.4M15.5 9.8l1.2 2" />
    </>
  ),
  cake: (
    // A slice with a cherry on top.
    <>
      <path d="M4 12 20 7.5V12Z" />
      <path d="M4 12v7.5h16V12" />
      <path d="M4 15.5h16" />
      <circle cx="17" cy="5" r="1.25" />
    </>
  ),
  bowl: (
    <>
      <path d="M3.5 11h17a8.5 8.5 0 0 1-17 0Z" />
      <path d="M9 20h6" />
      <path d="m14 3.5-2 6M18.5 4.5 14.8 10" />
    </>
  ),
  pie: (
    // Domed crust in a tin, with steam vents.
    <>
      <path d="M3.5 14c0-3.1 3.8-5.5 8.5-5.5s8.5 2.4 8.5 5.5" />
      <path d="M3 14h18l-2 5.5H5Z" />
      <path d="m10 11.3.9 1.6M13.6 11l.5 1.8" />
    </>
  ),
  taco: (
    // Shell with a ruffle of lettuce and a few bits of tomato peeking out.
    <>
      <path d="M3 18.5a9 9 0 0 1 18 0Z" />
      <path d="M7 18.5a5 5 0 0 1 10 0" />
      <path d="M4.6 13.6c.7-1.2 1.9-1.4 2.7-.5.4-1.3 1.7-1.8 2.8-1.1.6-1.2 2.2-1.4 3-.4.9-.9 2.4-.7 3 .4 1-.6 2.3-.2 2.7 1" />
      <path d="M9.5 15.5h.01M12.5 15h.01M15 15.8h.01" />
    </>
  ),
};
