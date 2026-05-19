import { RiderHeader } from "@/components/rider/RiderHeader";

export default function UberOnePage() {
  return (
    <div className="relative min-h-dvh bg-black px-4 pb-10 pt-[max(0.75rem,env(safe-area-inset-top))]">
      <RiderHeader title="Uber One" backHref="/menu" />
      <div className="mt-16 rounded-3xl bg-zinc-950 p-6 ring-1 ring-white/10">
        <div className="text-2xl font-semibold">Save on rides & delivery</div>
        <p className="mt-3 text-sm text-zinc-400">
          Mock upsell screen. Wire to subscriptions when you add a backend.
        </p>
      </div>
    </div>
  );
}
