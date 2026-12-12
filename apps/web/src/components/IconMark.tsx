import { LogoMark } from "./LogoMark";

// The app icon artwork, shared by app/icon.tsx and app/apple-icon.tsx (rendered by
// next/og, so colours are hex rather than CSS variables). The mark fills the centre
// 64%, well inside the safe zone Android masks to a circle or squircle.
export function IconMark({ px, radius }: { px: number; radius: number }) {
  const small = px <= 32;
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#fbe3e1",
        borderRadius: px * radius,
      }}
    >
      <LogoMark
        size={Math.round(px * (small ? 0.84 : 0.64))}
        color="#a4545a"
        detail={!small}
        strokeWidth={small ? 2.3 : 1.6}
      />
    </div>
  );
}
