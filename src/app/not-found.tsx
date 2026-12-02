import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="font-mono text-sm text-silver">ERR 404 · TRACE NOT ROUTED</p>
      <h1 className="metal-text text-5xl font-semibold">Page not found</h1>
      <Link href="/" className="mt-4 rounded-full bg-accent px-5 py-2.5 text-sm text-obsidian">Back to home</Link>
    </main>
  );
}
