import * as React from "react";

export default function RiderGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="relative min-h-dvh w-full bg-background">{children}</div>;
}
