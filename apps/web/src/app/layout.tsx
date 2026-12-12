import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk } from "next/font/google";
import "./globals.css";

const hanken = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Table for One · Quiet places to eat on your own in Sydney",
    template: "%s · Table for One",
  },
  description:
    "Counter seats, bar stools and easy walk-ins around Sydney, for people who like their own company at mealtimes.",
};

// Light only: also stops browsers applying their own dark styling to form controls.
export const viewport: Viewport = {
  themeColor: "#ffffff",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-AU" className={`${hanken.variable} h-full`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
