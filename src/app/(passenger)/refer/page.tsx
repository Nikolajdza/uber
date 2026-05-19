import { RiderHeader } from "@/components/rider/RiderHeader";

export default function ReferPage() {
  return (
    <div className="relative min-h-dvh bg-black px-4 pb-10 pt-[max(0.75rem,env(safe-area-inset-top))]">
      <RiderHeader title="Refer friends" backHref="/menu" />
      <div className="mt-16 text-sm text-zinc-300">
        Invite friends and earn ride credits. This is a static placeholder until referrals are implemented.
      </div>
    </div>
  );
}
