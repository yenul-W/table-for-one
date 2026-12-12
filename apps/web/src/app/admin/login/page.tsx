import type { Metadata } from "next";
import { Suspense } from "react";
import { Wordmark } from "@/components/Wordmark";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export default function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-4 pt-4 pb-20">
      <Wordmark />
      <h1 className="mt-16 text-3xl font-medium tracking-[-0.03em]">
        Sign in to review tips
      </h1>
      <p className="mt-3 mb-8 text-muted">
        We&apos;ll email you a link. No password needed.
      </p>
      <Suspense fallback={null}>
        <Form searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Form({
  searchParams,
}: {
  searchParams: PageProps<"/admin/login">["searchParams"];
}) {
  const { error } = await searchParams;
  return <LoginForm linkError={error === "link"} />;
}
