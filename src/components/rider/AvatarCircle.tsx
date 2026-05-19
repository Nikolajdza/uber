export function AvatarCircle({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const initial = name.trim().charAt(0).toUpperCase() || "?";
  return (
    <div
      className={
        "flex items-center justify-center rounded-full bg-zinc-800 text-sm font-semibold text-white " +
        (className ?? "")
      }
      aria-hidden
    >
      {initial}
    </div>
  );
}
