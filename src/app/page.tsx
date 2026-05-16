import { createClient } from "@/lib/supabase/server";

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  // "Auth session missing" is the normal response when no user is signed in —
  // it proves the client could reach Supabase, not a failure.
  const connectionOk = !error || error.name === "AuthSessionMissingError";

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8 font-sans">
      <h1 className="text-2xl font-semibold">Lazy Ledger — smoke test</h1>
      <div className="text-sm text-zinc-600">
        <p>
          Supabase connection:{" "}
          <span className="font-mono">{connectionOk ? "OK" : "ERROR"}</span>
        </p>
        <p>
          User:{" "}
          <span className="font-mono">{user?.email ?? "not signed in"}</span>
        </p>
        {error && !connectionOk && (
          <pre className="mt-2 text-red-600">{error.message}</pre>
        )}
      </div>
    </main>
  );
}
