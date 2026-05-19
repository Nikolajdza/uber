"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Circle, Square, Loader2, Locate, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useTripStore } from "@/store/trip-store";
import { useUserLocation } from "@/hooks/use-user-location";
import { usePlaceSearch } from "@/features/rides/api/use-place-search";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import type { PlaceSuggestion } from "@/lib/places-mock";

type FieldKind = "pickup" | "dropoff";

type Props = {
  /** When set, the "See prices" button is hidden and the form just stores selections. */
  hideSubmit?: boolean;
  /** Style variant for light marketing page vs. dark booking page. */
  variant?: "light" | "dark";
  /** Where to send the user when both fields are set + "See prices" is pressed. */
  submitHref?: string;
  /** Custom submit label. */
  submitLabel?: string;
};

export function InlineRideSearch({
  hideSubmit = false,
  variant = "light",
  submitHref = "/ride/choose",
  submitLabel = "See prices",
}: Props) {
  const router = useRouter();
  const geo = useUserLocation();
  const pickup = useTripStore((s) => s.draft.pickup);
  const dropoff = useTripStore((s) => s.draft.dropoff);
  const dispatch = useTripStore((s) => s.dispatch);

  const [activeField, setActiveField] = React.useState<FieldKind | null>(null);
  const [pickupQ, setPickupQ] = React.useState<string>(pickup?.label ?? "");
  const [dropoffQ, setDropoffQ] = React.useState<string>(dropoff?.label ?? "");
  const [submitting, setSubmitting] = React.useState(false);

  // Sync input text whenever store labels change (e.g. via map flow or other tab).
  React.useEffect(() => {
    setPickupQ(pickup?.label ?? "");
  }, [pickup?.label]);
  React.useEffect(() => {
    setDropoffQ(dropoff?.label ?? "");
  }, [dropoff?.label]);

  // First time: default pickup to current GPS reverse-geocoded label.
  React.useEffect(() => {
    if (pickup) return;
    if (geo.status !== "ready" || !geo.coords) return;
    dispatch({
      type: "SET_PICKUP",
      point: { lng: geo.coords[0], lat: geo.coords[1], label: geo.label || "Current location" },
    });
  }, [pickup, geo.status, geo.coords, geo.label, dispatch]);

  const activeQ = activeField === "pickup" ? pickupQ : activeField === "dropoff" ? dropoffQ : "";
  const debouncedQ = useDebouncedValue(activeQ, 280);
  const bias = React.useMemo(
    () => (geo.coords ? { lat: geo.coords[1], lng: geo.coords[0] } : undefined),
    [geo.coords?.[0], geo.coords?.[1]],
  );
  const { data: results = [], isFetching } = usePlaceSearch(debouncedQ, bias);

  function pickSuggestion(s: PlaceSuggestion) {
    const point = { ...s.point, label: s.title };
    if (activeField === "pickup") {
      dispatch({ type: "SET_PICKUP", point });
      setPickupQ(s.title);
    } else if (activeField === "dropoff") {
      dispatch({ type: "SET_DROPOFF", point });
      setDropoffQ(s.title);
    }
    setActiveField(null);
  }

  function useCurrentLocationForPickup() {
    if (!geo.coords) {
      geo.refresh();
      toast.message("Locating you…");
      return;
    }
    const label = geo.label || "Current location";
    dispatch({ type: "SET_PICKUP", point: { lng: geo.coords[0], lat: geo.coords[1], label } });
    setPickupQ(label);
    setActiveField(null);
  }

  function clearField(kind: FieldKind) {
    if (kind === "pickup") {
      setPickupQ("");
      dispatch({ type: "CLEAR_PICKUP" });
    } else {
      setDropoffQ("");
      dispatch({ type: "CLEAR_DROPOFF" });
    }
    setActiveField(kind);
  }

  async function seePrices() {
    if (!pickup || !dropoff) {
      toast.error("Choose pickup and dropoff first.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/route", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pickup: [pickup.lng, pickup.lat],
          dropoff: [dropoff.lng, dropoff.lat],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Route failed");
      dispatch({
        type: "SET_ROUTE",
        distanceM: data.distanceM,
        durationS: data.durationS,
        route: data.geometry,
      });
      toast.success("Route ready — pick a ride.");
      router.push(submitHref);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Route failed");
    } finally {
      setSubmitting(false);
    }
  }

  const wrapperRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    function onClickAway(e: MouseEvent) {
      if (!wrapperRef.current?.contains(e.target as Node)) setActiveField(null);
    }
    if (activeField) {
      document.addEventListener("mousedown", onClickAway);
      return () => document.removeEventListener("mousedown", onClickAway);
    }
  }, [activeField]);

  const styles = useVariantStyles(variant);

  return (
    <div className="relative" ref={wrapperRef}>
      <div className="relative">
        <div className={cn("absolute left-[19px] top-12 bottom-4 w-px", styles.connector)} aria-hidden />

        <FieldRow
          variant={variant}
          icon={<Circle className={cn("size-2.5 shrink-0", styles.icon)} aria-hidden />}
          label="Pickup"
          value={pickupQ}
          placeholder={geo.label || "Pickup location"}
          active={activeField === "pickup"}
          rounded="top"
          onFocus={() => setActiveField("pickup")}
          onChange={setPickupQ}
          onClear={pickupQ ? () => clearField("pickup") : undefined}
        />
        <FieldRow
          variant={variant}
          icon={<Square className={cn("size-2.5 shrink-0", styles.icon)} aria-hidden />}
          label="Dropoff"
          value={dropoffQ}
          placeholder="Where to?"
          active={activeField === "dropoff"}
          rounded="bottom"
          onFocus={() => setActiveField("dropoff")}
          onChange={setDropoffQ}
          onClear={dropoffQ ? () => clearField("dropoff") : undefined}
        />
      </div>

      {activeField ? (
        <div className={cn("relative z-30 mt-2 max-h-[320px] overflow-y-auto rounded-2xl shadow-lg", styles.panel)}>
          {activeField === "pickup" ? (
            <button
              type="button"
              onClick={useCurrentLocationForPickup}
              className={cn("flex w-full items-center gap-3 px-4 py-3 text-left", styles.row)}
            >
              <Locate className="size-4 text-emerald-500" />
              <div>
                <div className={cn("text-sm font-medium", styles.title)}>Use current location</div>
                <div className={cn("text-xs", styles.subtitle)}>{geo.label || "Locating…"}</div>
              </div>
            </button>
          ) : null}
          {isFetching ? (
            <div className={cn("flex items-center gap-2 px-4 py-3 text-sm", styles.subtitle)}>
              <Loader2 className="size-4 animate-spin" /> Searching…
            </div>
          ) : null}
          {results.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => pickSuggestion(s)}
              className={cn("flex w-full items-start gap-3 border-t px-4 py-3 text-left", styles.row, styles.divider)}
            >
              <div className="flex-1">
                <div className={cn("text-sm font-medium", styles.title)}>{s.title}</div>
                <div className={cn("text-xs", styles.subtitle)}>{s.subtitle}</div>
              </div>
            </button>
          ))}
          {!isFetching && results.length === 0 ? (
            <div className={cn("px-4 py-6 text-center text-sm", styles.subtitle)}>
              Type to search for an address.
            </div>
          ) : null}
        </div>
      ) : null}

      {!hideSubmit ? (
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={() => void seePrices()}
            disabled={!pickup || !dropoff || submitting}
            className={cn(
              "inline-flex h-12 items-center justify-center rounded-xl px-8 text-base font-semibold transition disabled:opacity-50",
              variant === "light"
                ? "bg-black text-white hover:bg-neutral-900"
                : "bg-white text-black hover:bg-neutral-100",
            )}
          >
            {submitting ? "Getting route…" : submitLabel}
          </button>
          <span className={cn("text-xs", variant === "light" ? "text-neutral-600" : "text-zinc-400")}>
            {geo.status === "loading"
              ? "Locating…"
              : geo.source === "gps"
                ? "GPS active"
                : `Default: ${geo.label || "fallback"}`}
          </span>
        </div>
      ) : null}
    </div>
  );
}

function FieldRow({
  variant,
  icon,
  label,
  value,
  placeholder,
  active,
  rounded,
  onFocus,
  onChange,
  onClear,
}: {
  variant: "light" | "dark";
  icon: React.ReactNode;
  label: string;
  value: string;
  placeholder: string;
  active: boolean;
  rounded: "top" | "bottom";
  onFocus: () => void;
  onChange: (v: string) => void;
  onClear?: () => void;
}) {
  const styles = useVariantStyles(variant);
  return (
    <div
      className={cn(
        "relative flex items-center gap-3 border px-4 py-3.5 transition",
        rounded === "top" ? "rounded-t-2xl border-b-0" : "rounded-b-2xl",
        styles.fieldBg,
        active && styles.fieldActive,
      )}
    >
      {icon}
      <div className="flex min-w-0 flex-1 flex-col">
        <span className={cn("text-[10px] font-medium uppercase tracking-wide", styles.fieldLabel)}>{label}</span>
        <input
          type="text"
          inputMode="search"
          value={value}
          placeholder={placeholder}
          onFocus={onFocus}
          onChange={(e) => onChange(e.target.value)}
          className={cn(
            "w-full bg-transparent text-base outline-none",
            variant === "light"
              ? "text-neutral-900 placeholder:text-neutral-500"
              : "text-white placeholder:text-zinc-500",
          )}
        />
      </div>
      {onClear ? (
        <button
          type="button"
          aria-label={`Clear ${label.toLowerCase()}`}
          onClick={onClear}
          className={cn(
            "ml-auto rounded-full p-1 transition",
            variant === "light"
              ? "text-neutral-500 hover:bg-neutral-200"
              : "text-zinc-400 hover:bg-zinc-800",
          )}
        >
          <X className="size-4" />
        </button>
      ) : null}
    </div>
  );
}

function useVariantStyles(variant: "light" | "dark") {
  return React.useMemo(() => {
    if (variant === "dark") {
      return {
        connector: "bg-zinc-700",
        icon: "fill-white text-white",
        fieldBg: "border-white/15 bg-zinc-950 ring-1 ring-white/5",
        fieldActive: "ring-2 ring-emerald-500/40",
        fieldLabel: "text-zinc-500",
        panel: "border border-white/10 bg-zinc-950",
        row: "hover:bg-zinc-900",
        title: "text-white",
        subtitle: "text-zinc-400",
        divider: "border-white/5",
      } as const;
    }
    return {
      connector: "bg-neutral-300",
      icon: "fill-neutral-900 text-neutral-900",
      fieldBg: "border-neutral-200 bg-neutral-100",
      fieldActive: "bg-white shadow-md ring-2 ring-black/5",
      fieldLabel: "text-neutral-500",
      panel: "border border-neutral-200 bg-white",
      row: "hover:bg-neutral-100",
      title: "text-neutral-900",
      subtitle: "text-neutral-500",
      divider: "border-neutral-100",
    } as const;
  }, [variant]);
}
