const bcrypt = require("bcrypt");
const { z } = require("zod");
const { findByEmail, findPublicById, createUser, toPublicUser } = require("../models/user.model");
const { SESSION_COOKIE_NAME, sessionCookieOptions } = require("../session");

const registerSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().toLowerCase().pipe(z.email().max(255)),
  password: z.string().min(8).max(128),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(1),
});

function validationError(res, error) {
  return res.status(400).json({
    message: "Invalid input",
    errors: error.issues.map((issue) => ({ field: issue.path.join("."), message: issue.message })),
  });
}

// Start a fresh session for the user (new session id prevents session fixation)
function startSession(req, userId) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((regenerateError) => {
      if (regenerateError) return reject(regenerateError);
      req.session.userId = userId;
      req.session.save((saveError) => (saveError ? reject(saveError) : resolve()));
    });
  });
}

const register = async (req, res) => {
  const parsed = registerSchema.safeParse(req.body ?? {});
  if (!parsed.success) return validationError(res, parsed.error);
  const { name, email, password } = parsed.data;

  try {
    if (await findByEmail(email)) {
      return res.status(409).json({ message: "User already exists" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await createUser({ name, email, passwordHash });

    await startSession(req, user.id);
    return res.status(201).json({ message: "User registered successfully", user });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const login = async (req, res) => {
  const parsed = loginSchema.safeParse(req.body ?? {});
  if (!parsed.success) return validationError(res, parsed.error);
  const { email, password } = parsed.data;

  try {
    const user = await findByEmail(email);
    const isPasswordValid = user ? await bcrypt.compare(password, user.passwordHash) : false;
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    await startSession(req, user.id);
    return res.status(200).json({ message: "Login successful", user: toPublicUser(user) });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const me = async (req, res) => {
  const userId = req.session?.userId;
  if (!userId) return res.status(401).json({ message: "Not authenticated" });

  try {
    const user = await findPublicById(userId);
    if (!user) return res.status(401).json({ message: "Not authenticated" });
    return res.status(200).json({ user });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const logout = (req, res) => {
  req.session.destroy((destroyError) => {
    if (destroyError) return res.status(500).json({ message: "Logout failed" });
    // Must use the same attributes the cookie was set with, or the browser keeps it
    res.clearCookie(SESSION_COOKIE_NAME, sessionCookieOptions);
    return res.status(200).json({ message: "Logout successful" });
  });
};

module.exports = { register, login, me, logout };
