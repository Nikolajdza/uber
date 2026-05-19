import Link from "next/link";
import { RiderHeader } from "@/components/rider/RiderHeader";

export default function PaymentPage() {
  return (
    <div className="relative min-h-dvh bg-black px-4 pb-10 pt-[max(0.75rem,env(safe-area-inset-top))]">
      <RiderHeader title="Payment" backHref="/menu" />
      <ul className="mt-16 divide-y divide-white/10">
        <li className="py-4">
          <div className="font-semibold">Visa ···· 4242</div>
          <div className="text-sm text-zinc-400">Default</div>
        </li>
        <li className="py-4">
          <div className="font-semibold">Apple Pay</div>
          <div className="text-sm text-zinc-400">Ready</div>
        </li>
      </ul>
      <Link href="/wallet" className="mt-6 inline-block text-sm text-emerald-400">
        Wallet
      </Link>
    </div>
  );
}
