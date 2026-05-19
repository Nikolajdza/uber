import Link from "next/link";
import { RiderHeader } from "@/components/rider/RiderHeader";

export default function HelpPage() {
  return (
    <div className="relative min-h-dvh bg-black px-4 pb-10 pt-[max(0.75rem,env(safe-area-inset-top))]">
      <RiderHeader title="Help" backHref="/menu" />
      <div className="mt-16 space-y-3 text-sm">
        <Link className="block rounded-2xl bg-zinc-950 px-4 py-4 ring-1 ring-white/10" href="/legal">
          Trip issues (stub)
        </Link>
        <div className="rounded-2xl bg-zinc-950 px-4 py-4 text-zinc-300 ring-1 ring-white/10">
          This is a demo app. Replace help endpoints with your backend.
        </div>
      </div>
    </div>
  );
}
