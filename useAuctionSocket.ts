"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { io, Socket } from "socket.io-client";

let socketSingleton: Socket | null = null;

function getSocket(): Socket {
  if (!socketSingleton) {
    socketSingleton = io(process.env.NEXT_PUBLIC_SOCKET_URL || "", {
      path: "/api/socket",
      withCredentials: true,
      autoConnect: true,
    });
  }
  return socketSingleton;
}

/**
 * Joins the given auction's room for the lifetime of the component and
 * exposes the raw socket plus connection status.
 */
export function useAuctionSocket(auctionId?: string) {
  const socketRef = useRef<Socket | null>(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const socket = getSocket();
    socketRef.current = socket;

    const onConnect = () => {
      setConnected(true);
      if (auctionId) socket.emit("auction:join", auctionId);
    };
    const onDisconnect = () => setConnected(false);

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);

    if (socket.connected && auctionId) socket.emit("auction:join", auctionId);

    return () => {
      if (auctionId) socket.emit("auction:leave", auctionId);
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
    };
  }, [auctionId]);

  const on = useCallback(<T,>(event: string, handler: (payload: T) => void) => {
    const socket = socketRef.current;
    if (!socket) return () => {};
    socket.on(event, handler as any);
    return () => socket.off(event, handler as any);
  }, []);

  return { socket: socketRef.current, connected, on };
}
