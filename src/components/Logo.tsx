import Link from "next/link";
import { Store } from "lucide-react";

export default function Logo() {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="Marketplace home">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-white shadow-sm">
        <Store className="h-5 w-5" strokeWidth={2.25} />
      </span>
      <span className="hidden text-xl font-bold tracking-tight text-gray-900 sm:inline">
        Marketplace
      </span>
    </Link>
  );
}
