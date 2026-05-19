"use client";

import { io, type Socket } from "socket.io-client";

let socket: Socket | null = null;

/**
 * Socket.io client singleton for future backend.
 * When `NEXT_PUBLIC_SOCKET_URL` is unset, returns null (use raw WS demo instead).
 */
export function getSocket(): Socket | null {
  const url = process.env.NEXT_PUBLIC_SOCKET_URL;
  if (!url) return null;
  if (!socket) {
    socket = io(url, { transports: ["websocket"], autoConnect: false });
  }
  return socket;
}

export function disconnectSocket() {
  socket?.disconnect();
  socket = null;
}
