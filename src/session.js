const session = require("express-session");
const { PrismaSessionStore } = require("@quixo3/prisma-session-store");
const prisma = require("./lib/prisma");

// The frontend runs on a different site than the API (localhost -> vercel.app),
// so in production the cookie must be SameSite=None; Secure or the browser won't send it.
const isProduction = process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL);

const SESSION_COOKIE_NAME = "mawid.sid";

const sessionCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
  path: "/",
};

const sessionMiddleware = session({
  name: SESSION_COOKIE_NAME,
  secret: process.env.SESSION_SECRET || "dev-only-secret-change-me",
  resave: false,
  saveUninitialized: false,
  proxy: isProduction, // Vercel terminates HTTPS at its proxy
  store: new PrismaSessionStore(prisma, {
    checkPeriod: 2 * 60 * 1000, // remove expired sessions every 2 minutes
    dbRecordIdIsSessionId: true,
    dbRecordIdFunction: undefined,
  }),
  cookie: {
    ...sessionCookieOptions,
    maxAge: 24 * 60 * 60 * 1000, // 1 day
  },
});

module.exports = { sessionMiddleware, SESSION_COOKIE_NAME, sessionCookieOptions };
