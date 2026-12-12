// The app icon artwork, shared by app/icon.tsx and app/apple-icon.tsx (rendered by next/og).
export function IconMark({ px, radius }: { px: number; radius: number }) {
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
        color: "#a4545a",
        fontSize: px * 0.56,
        fontWeight: 600,
        letterSpacing: "-0.04em",
      }}
    >
      1
    </div>
  );
}
