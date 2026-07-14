import prisma from '../config/prisma.js';

function parseId(id) {
  return parseInt(id, 10);
}

const userPublicSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  createdAt: true,
};

const userWithPasswordSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  password: true,
  createdAt: true,
};

export async function getAllUsers() {
  return prisma.user.findMany({
    select: userPublicSelect,
    orderBy: {
      createdAt: 'desc',
    },
  });
}

export async function getUserById(id) {
  return prisma.user.findUnique({
    where: {
      id: parseId(id),
    },
    select: userPublicSelect,
  });
}

export async function getUserByEmail(email) {
  return prisma.user.findUnique({
    where: {
      email,
    },
    select: userWithPasswordSelect,
  });
}

export async function createUser(data) {
  return prisma.user.create({
    data,
    select: userPublicSelect,
  });
}

export async function updateUser(id, data) {
  return prisma.user.update({
    where: {
      id: parseId(id),
    },
    data,
    select: userPublicSelect,
  });
}

export async function deleteUser(id) {
  return prisma.user.delete({
    where: {
      id: parseId(id),
    },
  });
}

export async function getPostsByUserId(userId) {
  return prisma.post.findMany({
    where: {
      userId: parseId(userId),
    },
    orderBy: {
      createdAt: 'desc',
    },
  });
}