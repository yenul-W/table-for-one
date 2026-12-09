import { SOLO_TAGS } from "@table-for-one/core";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-6 px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Table for One</h1>
      <p className="text-lg text-zinc-600 dark:text-zinc-400">
        Great places to eat solo in Sydney. Coming soon.
      </p>
      <ul className="flex flex-wrap gap-2">
        {SOLO_TAGS.map((tag) => (
          <li
            key={tag}
            className="rounded-full border border-zinc-300 px-3 py-1 text-sm dark:border-zinc-700"
          >
            {tag}
          </li>
        ))}
      </ul>
    </main>
  );
}
