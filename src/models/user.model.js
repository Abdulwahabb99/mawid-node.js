const prisma = require("../lib/prisma");

// Fields that are safe to send to the client (never the password hash)
const publicUserFields = { id: true, name: true, email: true, createdAt: true };

function findByEmail(email) {
  return prisma.user.findUnique({ where: { email } });
}

function findPublicById(id) {
  return prisma.user.findUnique({ where: { id }, select: publicUserFields });
}

function createUser({ name, email, passwordHash }) {
  return prisma.user.create({
    data: { name, email, passwordHash },
    select: publicUserFields,
  });
}

function toPublicUser(user) {
  return { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt };
}

module.exports = { findByEmail, findPublicById, createUser, toPublicUser };
