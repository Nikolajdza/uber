import Link from "next/link";

export function UberStickySeePrices() {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center pb-4 md:pb-6">
      <div className="pointer-events-auto w-full max-w-7xl px-4 md:px-6">
        <Link
          href="/ride/book"
          className="flex h-12 w-full items-center justify-center rounded-2xl bg-black text-sm font-medium text-white shadow-lg ring-1 ring-black/10 transition hover:bg-neutral-900 md:h-14 md:text-base"
        >
          See prices
        </Link>
      </div>
    </div>
  );
}
