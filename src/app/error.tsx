"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="font-mono text-sm text-silver">SYSTEM FAULT</p>
      <h1 className="metal-text text-4xl font-semibold">Something went wrong.</h1>
      <button onClick={reset} className="mt-4 rounded-full bg-accent px-5 py-2.5 text-sm text-obsidian">Try again</button>
    </main>
  );
}
