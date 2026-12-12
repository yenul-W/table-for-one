import Link from "next/link";
import { Explorer } from "@/components/explorer/Explorer";
import { quietLink, Wordmark } from "@/components/Wordmark";

export default function Home() {
  return (
    <main className="flex h-dvh flex-col">
      <header className="z-30 flex items-center justify-between gap-4 border-b border-line bg-page px-4 py-3 lg:px-6">
        {/* On desktop the list panel shows the big wordmark; don't say it twice. */}
        <Wordmark className="lg:invisible" />
        <Link href="/about" className={`text-sm ${quietLink}`}>
          About
        </Link>
      </header>
      <Explorer />
    </main>
  );
}
