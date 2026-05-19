import { RiderHeader } from "@/components/rider/RiderHeader";

export default function SettingsPage() {
  return (
    <div className="relative min-h-dvh bg-black px-4 pb-10 pt-[max(0.75rem,env(safe-area-inset-top))]">
      <RiderHeader title="Settings" backHref="/menu" />
      <div className="mt-16 space-y-4 text-sm text-zinc-300">
        <Row title="Notifications" value="On" />
        <Row title="Safety" value="Mock tools" />
        <Row title="Privacy" value="Center" />
        <Row title="Accessibility" value="System" />
      </div>
    </div>
  );
}

function Row({ title, value }: { title: string; value: string }) {
  return (
    <button
      type="button"
      className="flex w-full items-center justify-between rounded-2xl bg-zinc-950 px-4 py-4 text-left ring-1 ring-white/10"
    >
      <span>{title}</span>
      <span className="text-zinc-500">{value}</span>
    </button>
  );
}
