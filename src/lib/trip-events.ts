/**
 * Lightweight browser event bus for dev/analytics hooks.
 * Trip state is owned by the Zustand `trip-store` (`useRiderTrip` hook).
 */
"use client";

const bus = new EventTarget();

export function emitAppEvent(name: string, detail?: unknown) {
  bus.dispatchEvent(new CustomEvent(name, { detail }));
}

export function onAppEvent(name: string, fn: (e: CustomEvent) => void) {
  bus.addEventListener(name, fn as EventListener);
  return () => bus.removeEventListener(name, fn as EventListener);
}
