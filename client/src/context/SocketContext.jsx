import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { api, SOCKET_URL, setSocketId } from '../lib/api';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (!user) return undefined;

    // Same address locally (Vite proxy), straight to Render when live.
    // Each connection attempt fetches a fresh 2-minute token, because the cookie
    // isn't sent to Render's domain.
    const s = io(SOCKET_URL || undefined, {
      withCredentials: !SOCKET_URL,
      auth: (cb) => {
        api
          .get('/auth/socket-token')
          .then((res) => cb({ token: res.data.token }))
          .catch(() => cb({}));
      },
    });
    s.on('connect', () => setSocketId(s.id));
    s.on('disconnect', () => setSocketId(null));
    setSocket(s);

    return () => {
      s.disconnect();
      setSocketId(null);
      setSocket(null);
    };
  }, [user?._id]); // eslint-disable-line react-hooks/exhaustive-deps

  return <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useSocket = () => useContext(SocketContext);

/** Subscribe to a socket event for the lifetime of a component. */
// eslint-disable-next-line react-refresh/only-export-components
export function useSocketEvent(event, handler) {
  const socket = useSocket();
  useEffect(() => {
    if (!socket) return undefined;
    socket.on(event, handler);
    return () => socket.off(event, handler);
  }, [socket, event, handler]);
}
