import { RiderHeader } from "@/components/rider/RiderHeader";

export default function PromosPage() {
  return (
    <div className="relative min-h-dvh bg-black px-4 pb-10 pt-[max(0.75rem,env(safe-area-inset-top))]">
      <RiderHeader title="Promotions" backHref="/menu" />
      <div className="mt-16 rounded-2xl bg-zinc-950 p-4 ring-1 ring-white/10">
        <div className="font-semibold">WELCOME10</div>
        <div className="mt-1 text-sm text-zinc-400">$10 off your first rides (mock)</div>
      </div>
    </div>
  );
}
