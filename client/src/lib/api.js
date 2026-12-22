import axios from 'axios';

// REST calls always go to /api on the site's own address: Vite's proxy locally, and a
// Vercel rewrite to the Render backend when live. That keeps the login cookie first-party.
// Socket.io can't go through Vercel, so when live it connects straight to Render.
export const SOCKET_URL = (import.meta.env.VITE_SOCKET_URL || '').replace(/\/$/, '');

export const api = axios.create({
  baseURL: '/api',
  withCredentials: true, // send the httpOnly JWT cookie
});

/** The server uses this header to skip echoing a change back to the socket that made it. */
export function setSocketId(id) {
  if (id) api.defaults.headers.common['x-socket-id'] = id;
  else delete api.defaults.headers.common['x-socket-id'];
}

export const errMsg = (err) => {
  const status = err?.response?.status;
  if (!err?.response || status === 502 || status === 503 || status === 504) {
    return "Can't reach the server. If the site has been idle, it may be waking up. Try again in a minute.";
  }
  return err.response.data?.message || err.message || 'Something went wrong';
};
