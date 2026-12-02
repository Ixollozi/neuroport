import type { SessionOptions } from "iron-session";

export type AdminSessionData = {
  adminId?: string;
  email?: string;
  isLoggedIn: boolean;
};

const DEV_SECRET = "dev-only-session-secret-min-32-chars-long!!";
const envSecret = process.env.SESSION_SECRET?.trim() ?? "";

/**
 * The dev fallback is public (it is in the repo), so anyone could forge an admin
 * cookie with it. In production the admin area fails closed until a real secret is set.
 */
export const sessionSecretInsecure =
  process.env.NODE_ENV === "production" &&
  (envSecret.length < 32 || envSecret === DEV_SECRET);

export const sessionOptions: SessionOptions = {
  password: envSecret.length >= 32 ? envSecret : DEV_SECRET,
  cookieName: "np_admin_session",
  cookieOptions: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  },
};
