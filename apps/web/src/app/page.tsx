import Link from "next/link";
import { Explorer } from "@/components/explorer/Explorer";
import { Wordmark } from "@/components/Wordmark";

export default function Home() {
  return (
    <main className="flex h-dvh flex-col">
      <header className="z-30 flex items-center justify-between gap-4 border-b border-rule bg-paper px-4 py-3 lg:px-6">
        <Wordmark />
        <p className="hidden font-mono text-[11px] text-ink-soft md:block">
          Solo ratings come from diners&apos; tips · tips open soon
        </p>
        <Link
          href="/about"
          className="font-mono text-xs tracking-wider uppercase hover:text-tomato"
        >
          About
        </Link>
      </header>
      <Explorer />
    </main>
  );
}
