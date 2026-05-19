"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

const nav = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/drivers", label: "Drivers" },
  { href: "/admin/trips", label: "Trips" },
  { href: "/admin/analytics", label: "Analytics" },
  { href: "/admin/live", label: "Live map" },
  { href: "/admin/surge", label: "Surge" },
  { href: "/admin/reports", label: "Reports" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/v1/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-dvh bg-background">
      <aside className="hidden w-56 shrink-0 border-r border-border md:block">
        <div className="flex h-14 items-center border-b border-border px-4 text-sm font-semibold">
          Admin
        </div>
        <ScrollArea className="h-[calc(100dvh-3.5rem)]">
          <nav className="flex flex-col gap-1 p-2 text-sm">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-lg px-3 py-2 transition hover:bg-muted",
                  pathname === item.href && "bg-muted font-medium",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </ScrollArea>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b border-border px-4">
          <div className="text-sm text-muted-foreground">RBAC-ready shell</div>
          <Button variant="outline" size="sm" className="rounded-full" type="button" onClick={logout}>
            Log out
          </Button>
        </header>
        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
