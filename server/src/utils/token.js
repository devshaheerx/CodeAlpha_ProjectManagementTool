import jwt from 'jsonwebtoken';

const isProd = () => process.env.NODE_ENV === 'production';
const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;

export const signToken = (userId) =>
  jwt.sign({ id: String(userId) }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

// A short-lived token for opening the Socket.io connection. When live, the socket connects
// straight to Render, a different domain from the site, so it can't use the cookie.
export const signSocketToken = (userId) =>
  jwt.sign({ id: String(userId), scope: 'socket' }, process.env.JWT_SECRET, { expiresIn: '2m' });

// The browser reaches the API through the site's own address: Vite's proxy locally,
// and a Vercel rewrite to Render when live. So the cookie is first-party everywhere.
export const cookieOptions = () => ({
  httpOnly: true,
  secure: isProd(),
  sameSite: 'lax',
  maxAge: SEVEN_DAYS,
  path: '/',
});

export const setAuthCookie = (res, userId) => res.cookie('token', signToken(userId), cookieOptions());

export const clearAuthCookie = (res) => {
  const { maxAge, ...opts } = cookieOptions();
  res.clearCookie('token', opts);
};
