import Link from "next/link";
import { MenuList } from "@/components/rider/MenuList";
import { RiderHeader } from "@/components/rider/RiderHeader";

export default function MenuPage() {
  return (
    <div className="relative min-h-dvh bg-black px-3 pb-10 pt-[max(0.75rem,env(safe-area-inset-top))]">
      <RiderHeader title="Menu" backHref="/" />
      <div className="mt-16">
        <div className="mb-6 text-2xl font-semibold">Menu</div>
        <MenuList />
        <Link href="/portals" className="mt-6 block text-sm text-emerald-400">
          All apps (passenger / driver / admin)
        </Link>
        <Link href="/driver" className="mt-2 block text-sm text-zinc-400">
          Driver app →
        </Link>
        <Link href="/login" className="mt-8 block text-sm text-emerald-400">
          Sign in (mock)
        </Link>
      </div>
    </div>
  );
}
