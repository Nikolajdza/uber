import Link from "next/link";
import { RiderHeader } from "@/components/rider/RiderHeader";

export default function WalletPage() {
  return (
    <div className="relative min-h-dvh bg-black px-4 pb-10 pt-[max(0.75rem,env(safe-area-inset-top))]">
      <RiderHeader title="Wallet" backHref="/menu" />
      <div className="mt-16 text-sm text-zinc-400">Uber Cash (mock)</div>
      <div className="mt-2 text-4xl font-semibold">$12.40</div>
      <Link
        href="/payment"
        className="mt-8 inline-flex rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-black"
      >
        Add funds
      </Link>
    </div>
  );
}
