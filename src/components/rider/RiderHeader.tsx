import Link from "next/link";

export function RiderHeader({
  title,
  backHref,
}: {
  title?: string;
  backHref?: string;
}) {
  return (
    <header className="pointer-events-none absolute left-0 right-0 top-0 z-20 flex items-center justify-between px-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
      <div className="pointer-events-auto flex items-center gap-2">
        {backHref ? (
          <Link
            href={backHref}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-black/70 text-lg text-white ring-1 ring-white/10 backdrop-blur"
            aria-label="Back"
          >
            ‹
          </Link>
        ) : (
          <Link
            href="/menu"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-black/70 text-sm font-semibold text-white ring-1 ring-white/10 backdrop-blur"
            aria-label="Menu"
          >
            ☰
          </Link>
        )}
      </div>
      {title ? (
        <div className="pointer-events-none flex-1 text-center text-sm font-medium text-white drop-shadow">
          {title}
        </div>
      ) : (
        <div className="flex-1" />
      )}
      <div className="pointer-events-auto">
        <Link
          href="/account"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-black/70 text-xs font-semibold text-white ring-1 ring-white/10 backdrop-blur"
        >
          Me
        </Link>
      </div>
    </header>
  );
}
