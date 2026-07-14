import prisma from '../config/prisma.js';

function parseId(id) {
  return parseInt(id, 10);
}

const authorSelect = {
  id: true,
  name: true,
  email: true,
};

const postSelect = {
  id: true,
  userId: true,
  title: true,
  content: true,
  createdAt: true,
};

export async function getAllPosts() {
  return prisma.post.findMany({
    include: {
      user: {
        select: authorSelect,
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });
}

export async function getPostById(id) {
  return prisma.post.findUnique({
    where: {
      id: parseId(id),
    },
    include: {
      user: {
        select: authorSelect,
      },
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

export async function createPost(data) {
  return prisma.post.create({
    data,
    select: postSelect,
  });
}

export async function updatePost(id, data) {
  return prisma.post.update({
    where: {
      id: parseId(id),
    },
    data,
    select: postSelect,
  });
}

export async function deletePost(id) {
  return prisma.post.delete({
    where: {
      id: parseId(id),
    },
  });
}