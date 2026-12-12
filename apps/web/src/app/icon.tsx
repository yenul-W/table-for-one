import { ImageResponse } from "next/og";
import { IconMark as Mark } from "@/components/IconMark";

// App icon: a rose "1" on blush, the "One" in Table for One. The glyph sits well
// inside the safe zone so Android can mask it to a circle or squircle.
export function generateImageMetadata() {
  return [32, 192, 512].map((px) => ({
    id: String(px),
    size: { width: px, height: px },
    contentType: "image/png",
  }));
}

export default async function Icon({ id }: { id: Promise<string> }) {
  const px = Number(await id);
  return new ImageResponse(<Mark px={px} radius={px <= 32 ? 0.22 : 0} />, {
    width: px,
    height: px,
  });
}
