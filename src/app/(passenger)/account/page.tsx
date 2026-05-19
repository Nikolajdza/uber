"use client";

import * as React from "react";
import Link from "next/link";
import { RiderHeader } from "@/components/rider/RiderHeader";
import { AvatarCircle } from "@/components/rider/AvatarCircle";

type Me = { id: string; name: string; phone: string; rating: number; uberOne: boolean };

export default function AccountPage() {
  const [me, setMe] = React.useState<Me | null>(null);

  React.useEffect(() => {
    void (async () => {
      const res = await fetch("/api/v1/me");
      setMe(await res.json());
    })();
  }, []);

  return (
    <div className="relative min-h-dvh bg-black px-4 pb-10 pt-[max(0.75rem,env(safe-area-inset-top))]">
      <RiderHeader title="Account" backHref="/menu" />
      <div className="mt-16 flex items-center gap-4">
        <AvatarCircle name={me?.name ?? "R"} className="h-16 w-16 text-xl" />
        <div>
          <div className="text-xl font-semibold">{me?.name ?? "…"}</div>
          <div className="text-sm text-zinc-400">{me?.phone ?? ""}</div>
          <div className="text-xs text-zinc-500">Rating {me?.rating?.toFixed(2) ?? "—"}</div>
        </div>
      </div>
      <div className="mt-10 space-y-3 text-sm">
        <Link className="block rounded-2xl bg-zinc-950 px-4 py-4 ring-1 ring-white/10" href="/wallet">
          Wallet
        </Link>
        <Link className="block rounded-2xl bg-zinc-950 px-4 py-4 ring-1 ring-white/10" href="/payment">
          Payment
        </Link>
        <Link className="block rounded-2xl bg-zinc-950 px-4 py-4 ring-1 ring-white/10" href="/settings">
          Settings
        </Link>
      </div>
    </div>
  );
}
