const session = require("express-session");
const prisma = require("@prisma/client");

const prismaSessionStore = require("prisma-session-store")(session);

const sessionMiddleware = session({
  secret: process.env.SESSION_SECRET || "default-secret",
  resave: false,
  saveUninitialized: false,
  store: new prismaSessionStore(prisma, {
    checkPeriod: 2 * 60 * 1000, // Check for expired sessions every 2 minutes
    dbRecordIdIsSessionId: true,
    dbRecordIdFunction: undefined,
  }),
  cookie: {
    maxAge: 24 * 60 * 60 * 1000, // 1 day
    secure: process.env.NODE_ENV === "production", // Set to true in production
    httpOnly: true,
    sameSite: "lax",
  },
});

module.exports = sessionMiddleware;