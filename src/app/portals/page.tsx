import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const apps = [
  { href: "/", title: "Passenger", desc: "Map, booking, payments UI." },
  { href: "/driver", title: "Driver", desc: "Online/offline, requests, earnings shell." },
  { href: "/admin", title: "Admin", desc: "Ops dashboard — cookie-gated mock session." },
  { href: "/splash", title: "Splash", desc: "Marketing-style entry." },
];

export default function PortalsPage() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col gap-4 px-4 py-10">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Apps</h1>
        <p className="mt-1 text-sm text-muted-foreground">Pick a surface — all share the same Next.js deploy.</p>
      </div>
      <div className="grid gap-3">
        {apps.map((a) => (
          <Card key={a.href} className="border-border/60 bg-card/60 backdrop-blur">
            <CardHeader>
              <CardTitle className="text-lg">{a.title}</CardTitle>
              <CardDescription>{a.desc}</CardDescription>
            </CardHeader>
            <CardContent>
              <Link
                href={a.href}
                className={cn(buttonVariants({ variant: "secondary" }), "inline-flex rounded-2xl")}
              >
                Open
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
