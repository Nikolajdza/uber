import { RiderHeader } from "@/components/rider/RiderHeader";

export default function LegalPage() {
  return (
    <div className="relative min-h-dvh bg-black px-4 pb-10 pt-[max(0.75rem,env(safe-area-inset-top))]">
      <RiderHeader title="Legal" backHref="/menu" />
      <div className="mt-16 space-y-4 text-sm leading-relaxed text-zinc-300">
        <p>
          This project is an educational UI demo. It is not affiliated with Uber. Replace this copy with your
          own terms and privacy policy before shipping anything publicly.
        </p>
        <p className="text-zinc-500">Mock data only. No real rides are booked.</p>
      </div>
    </div>
  );
}
