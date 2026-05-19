import { RiderHeader } from "@/components/rider/RiderHeader";

export default function MessagesPage() {
  return (
    <div className="relative min-h-dvh bg-black px-4 pb-10 pt-[max(0.75rem,env(safe-area-inset-top))]">
      <RiderHeader title="Messages" backHref="/menu" />
      <div className="mt-16 text-sm text-zinc-400">No messages yet (mock inbox).</div>
    </div>
  );
}
