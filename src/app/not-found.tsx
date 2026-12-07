import Link from "next/link";
import { SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-md flex-col items-center px-6 py-24 text-center">
      <SearchX className="h-12 w-12 text-gray-400" />
      <h1 className="mt-4 text-2xl font-bold text-gray-900">This listing isn&apos;t available</h1>
      <p className="mt-2 text-gray-600">It may have been removed, or the link is wrong.</p>
      <Link href="/" className="mt-6 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark">
        Browse Marketplace
      </Link>
    </main>
  );
}
