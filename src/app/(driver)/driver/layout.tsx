"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const links = [
  { href: "/driver", label: "Home" },
  { href: "/driver/requests", label: "Requests" },
  { href: "/driver/earnings", label: "Earnings" },
  { href: "/driver/heatmap", label: "Heatmap" },
  { href: "/driver/history", label: "History" },
];

export default function DriverLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-background">
      <header className="border-b border-border px-4 py-4">
        <div className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Driver</div>
        <div className="text-lg font-semibold">Operations</div>
      </header>
      <nav className="flex gap-2 overflow-x-auto border-b border-border px-2 py-2 text-sm">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={cn(
              "whitespace-nowrap rounded-full px-3 py-1.5 ring-1 ring-transparent transition",
              pathname === l.href
                ? "bg-secondary text-secondary-foreground ring-border"
                : "text-muted-foreground hover:bg-muted",
            )}
          >
            {l.label}
          </Link>
        ))}
      </nav>
      <main className="flex-1 px-4 py-4">{children}</main>
    </div>
  );
}
