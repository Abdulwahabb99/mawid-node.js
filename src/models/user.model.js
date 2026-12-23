const prisma = require("@prisma/client");

async function findByEmail(email) {
  return await prisma.user.findUnique({
    where: {
      email: email
    }
  });
}

async function createUser(userData) {
  return await prisma.user.create({
    data: userData
  });
}

module.exports = {
  findByEmail,
  createUser
};