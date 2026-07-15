import type { Server as IOServer } from "socket.io";

// The custom server (server.js) creates the Socket.io instance and stores it
// on the Node global object so API route handlers (running in the same
// process) can emit events without re-instantiating a server.
declare global {
  // eslint-disable-next-line no-var
  var _io: IOServer | undefined;
}

export function setIO(io: IOServer) {
  global._io = io;
}

export function getIO(): IOServer {
  if (!global._io) {
    throw new Error(
      "Socket.io server not initialized. Ensure the app is started via `node server.js`."
    );
  }
  return global._io;
}

// Canonical event names used across the app — kept in one place so the
// client and server never drift apart.
export const SOCKET_EVENTS = {
  AUCTION_STATE: "auction:state", // full state sync on join
  AUCTION_STARTED: "auction:started",
  AUCTION_PAUSED: "auction:paused",
  AUCTION_RESUMED: "auction:resumed",
  AUCTION_COMPLETED: "auction:completed",
  PLAYER_NEXT: "auction:player_next",
  BID_PLACED: "auction:bid_placed",
  PLAYER_SOLD: "auction:player_sold",
  PLAYER_UNSOLD: "auction:player_unsold",
  PLAYER_SKIPPED: "auction:player_skipped",
  TIMER_RESTARTED: "auction:timer_restarted",
  TIMER_TICK: "auction:timer_tick",
} as const;

export function auctionRoom(auctionId: string) {
  return `auction:${auctionId}`;
}
