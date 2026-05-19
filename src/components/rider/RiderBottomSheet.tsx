import * as React from "react";

export function RiderBottomSheet({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={
        "rounded-t-3xl bg-zinc-950 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] text-white shadow-[0_-8px_40px_rgba(0,0,0,0.55)] ring-1 ring-white/10 " +
        (className ?? "")
      }
    >
      {children}
    </div>
  );
}
