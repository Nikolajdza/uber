import { RiderHeader } from "@/components/rider/RiderHeader";

export default function WorkPage() {
  return (
    <div className="relative min-h-dvh bg-black px-4 pb-10 pt-[max(0.75rem,env(safe-area-inset-top))]">
      <RiderHeader title="Uber for Business" backHref="/menu" />
      <div className="mt-16 text-sm text-zinc-300">
        Connect a company profile, set policies, and centralize receipts. Stub screen for now.
      </div>
    </div>
  );
}
