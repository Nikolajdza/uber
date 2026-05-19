/**
 * Lightweight WebSocket server for trip sync (same repo as Next).
 * Run: npm run dev:ws  (default port 3001)
 *
 * Protocol (JSON):
 * - Client → Server: { action: "subscribe", tripId, pickup: [lng,lat], dropoff: [lng,lat] }
 * - Client → Server: { action: "start_ride", tripId }  // begins pickup → dropoff leg
 * - Server → Client: { type: "driver_location", position: [lng,lat], heading }
 * - Server → Client: { type: "trip_event", event: "driver_arrived" | "trip_completed" }
 */
import { WebSocketServer } from "ws";

const PORT = Number(process.env.WS_PORT || 3001);

/** @typedef {{ clients: Set<import("ws").WebSocket>, timer?: NodeJS.Timeout }} Room */

/** @type {Map<string, Room>} */
const rooms = new Map();

/** @type {Map<string, { pickup: [number, number]; dropoff: [number, number] }>} */
const tripMeta = new Map();

function broadcast(tripId, payload) {
  const room = rooms.get(tripId);
  if (!room) return;
  const data = JSON.stringify(payload);
  for (const client of room.clients) {
    if (client.readyState === 1) client.send(data);
  }
}

function ensureRoom(tripId) {
  if (!rooms.has(tripId)) rooms.set(tripId, { clients: new Set() });
  return rooms.get(tripId);
}

function clearTimer(room) {
  if (room.timer) clearInterval(room.timer);
  room.timer = undefined;
}

/**
 * @param {string} tripId
 * @param {[number, number]} from
 * @param {[number, number]} to
 * @param {number} ticks
 * @param {"driver_arrived" | "trip_completed"} endEvent
 */
function animateLeg(tripId, from, to, ticks, endEvent) {
  const room = ensureRoom(tripId);
  clearTimer(room);
  const h0 =
    (Math.atan2(to[0] - from[0], to[1] - from[1]) * 180) / Math.PI;
  broadcast(tripId, {
    type: "driver_location",
    position: [from[0], from[1]],
    heading: h0,
  });
  let step = 0;
  room.timer = setInterval(() => {
    step += 1;
    const t = Math.min(1, step / ticks);
    const lng = from[0] + (to[0] - from[0]) * t;
    const lat = from[1] + (to[1] - from[1]) * t;
    const heading =
      (Math.atan2(to[0] - from[0], to[1] - from[1]) * 180) / Math.PI;
    broadcast(tripId, {
      type: "driver_location",
      position: [lng, lat],
      heading,
    });
    if (t >= 1) {
      clearTimer(room);
      broadcast(tripId, { type: "trip_event", event: endEvent });
    }
  }, 900);
}

const wss = new WebSocketServer({ port: PORT });

wss.on("connection", (socket) => {
  /** @type {string | undefined} */
  let joinedTrip;

  socket.on("message", (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return;
    }

    if (msg.action === "subscribe" && msg.tripId && msg.pickup && msg.dropoff) {
      joinedTrip = msg.tripId;
      const room = ensureRoom(joinedTrip);
      room.clients.add(socket);
      tripMeta.set(joinedTrip, {
        pickup: msg.pickup,
        dropoff: msg.dropoff,
      });

      const [plng, plat] = msg.pickup;
      const start = /** @type {[number, number]} */ ([
        plng - 0.008,
        plat - 0.006,
      ]);

      animateLeg(joinedTrip, start, msg.pickup, 12, "driver_arrived");
      return;
    }

    if (msg.action === "start_ride" && msg.tripId) {
      const meta = tripMeta.get(msg.tripId);
      if (!meta) return;
      animateLeg(msg.tripId, meta.pickup, meta.dropoff, 18, "trip_completed");
    }
  });

  socket.on("close", () => {
    if (!joinedTrip) return;
    const room = rooms.get(joinedTrip);
    if (!room) return;
    room.clients.delete(socket);
    if (room.clients.size === 0) {
      clearTimer(room);
      rooms.delete(joinedTrip);
      tripMeta.delete(joinedTrip);
    }
  });
});

console.log(`[realtime] WebSocket listening on ws://localhost:${PORT}`);
