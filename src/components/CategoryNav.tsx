import Link from "next/link";
import { Bike, Dumbbell, Gamepad2, LayoutGrid, Plus, Shirt, Smartphone, Sofa, type LucideIcon } from "lucide-react";
import { CATEGORIES } from "@/lib/categories";

const ICONS: Record<string, LucideIcon> = {
  electronics: Smartphone,
  vehicles: Bike,
  furniture: Sofa,
  "clothing-accessories": Shirt,
  gaming: Gamepad2,
  "sporting-goods": Dumbbell,
};

function hrefFor(slug: string | undefined, q: string) {
  const params = new URLSearchParams();
  if (slug) params.set("category", slug);
  if (q) params.set("q", q);
  const qs = params.toString();
  return qs ? `/?${qs}` : "/";
}

const ITEMS = [
  { name: "All listings", slug: undefined as string | undefined, Icon: LayoutGrid },
  ...CATEGORIES.map((c) => ({ name: c.name as string, slug: c.slug as string | undefined, Icon: ICONS[c.slug] })),
];

// Desktop: sidebar on the left. Phones/tablets: a row of scrollable chips.
export default function CategoryNav({ activeSlug, q = "" }: { activeSlug?: string; q?: string }) {
  return (
    <>
      <aside className="hidden w-72 shrink-0 lg:block">
        <div className="sticky top-20 space-y-5">
          <div>
            <h1 className="px-2 text-2xl font-bold text-gray-900">Marketplace</h1>
            <Link
              href="/create"
              className="mt-4 flex h-10 items-center justify-center gap-2 rounded-lg bg-brand-soft text-sm font-semibold text-brand transition hover:bg-brand/15"
            >
              <Plus className="h-4 w-4" strokeWidth={2.5} /> Create new listing
            </Link>
          </div>
          <hr className="border-gray-200" />
          <nav aria-label="Categories">
            <h2 className="mb-2 px-2 text-[17px] font-semibold text-gray-900">Categories</h2>
            <ul className="space-y-0.5">
              {ITEMS.map(({ name, slug, Icon }) => {
                const active = slug === activeSlug;
                return (
                  <li key={name}>
                    <Link
                      href={hrefFor(slug, q)}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center gap-3 rounded-lg px-2 py-2 text-[15px] font-medium transition ${
                        active ? "bg-brand-soft text-brand" : "text-gray-800 hover:bg-gray-200/70"
                      }`}
                    >
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-full ${
                          active ? "bg-brand text-white" : "bg-gray-200 text-gray-700"
                        }`}
                      >
                        <Icon className="h-[18px] w-[18px]" />
                      </span>
                      {name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </aside>

      <nav aria-label="Categories" className="-mx-4 mb-4 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:hidden">
        <ul className="flex w-max gap-2 pb-1">
          {ITEMS.map(({ name, slug, Icon }) => {
            const active = slug === activeSlug;
            return (
              <li key={name}>
                <Link
                  href={hrefFor(slug, q)}
                  aria-current={active ? "page" : undefined}
                  className={`flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-sm font-medium transition ${
                    active
                      ? "border-brand bg-brand text-white"
                      : "border-gray-300 bg-white text-gray-800 hover:bg-gray-100"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {slug ? name : "All"}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
