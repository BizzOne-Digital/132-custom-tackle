import Link from "next/link";
export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-ink px-4 text-center text-white">
      <div>
        <p className="h-brush text-8xl text-glow">404</p>
        <h1 className="h-display mt-2 text-4xl">This one got away.</h1>
        <p className="mt-2 text-zinc-400">The page you&apos;re looking for doesn&apos;t exist.</p>
        <div className="mt-6 flex justify-center gap-3"><Link href="/" className="btn-primary">Home</Link><Link href="/shop" className="btn-outline">Shop Jigs</Link></div>
      </div>
    </main>
  );
}
