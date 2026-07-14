import {
  getAllPosts,
  getPostById as getPostByIdModel,
  getPostsByUserId,
  createPost as createPostModel,
  updatePost as updatePostModel,
  deletePost as deletePostModel,
} from '../models/post.model.js';

import {
  sanitizeString,
  hasControlChars,
  hasHtmlTags,
} from '../utils/sanitize.js';


function validatePostData(title, content) {
  const cleanTitle = sanitizeString(title);
  const cleanContent = sanitizeString(content);


  if (
    hasControlChars(cleanTitle) ||
    hasHtmlTags(cleanTitle)
  ) {
    return {
      error: 'Título inválido',
    };
  }


  if (
    hasControlChars(cleanContent) ||
    hasHtmlTags(cleanContent)
  ) {
    return {
      error: 'Contenido inválido',
    };
  }


  if (cleanTitle.length < 2) {
    return {
      error: 'El título debe tener al menos 2 caracteres',
    };
  }


  if (!cleanContent) {
    return {
      error: 'El contenido es obligatorio',
    };
  }


  return {
    data: {
      title: cleanTitle,
      content: cleanContent,
    },
  };
}


/**
 * GET /posts
 * Lectura pública.
 */
export async function getPosts(req, res) {
  try {

    const posts = await getAllPosts();

    return res.json(posts);

  } catch {

    return res.status(500).json({
      message: 'Error interno del servidor',
    });

  }
}


/**
 * GET /posts/:id
 * Lectura pública.
 */
export async function getPostById(req, res) {
  try {

    const post = await getPostByIdModel(req.params.id);


    if (!post) {
      return res.status(404).json({
        message: 'Post no encontrado',
      });
    }


    return res.json(post);


  } catch {

    return res.status(500).json({
      message: 'Error interno del servidor',
    });

  }
}


/**
 * GET /users/:id/posts
 * Lectura pública.
 */
export async function getUserPosts(req, res) {
  try {

    const posts = await getPostsByUserId(req.params.id);

    return res.json(posts);


  } catch {

    return res.status(500).json({
      message: 'Error interno del servidor',
    });

  }
}


/**
 * POST /posts
 *
 * Requiere autenticación.
 *
 * El propietario SIEMPRE es req.user.id.
 */
export async function createPost(req, res) {
  try {

    const {
      title,
      content,
    } = req.body;


    const validation = validatePostData(
      title,
      content
    );


    if (validation.error) {
      return res.status(400).json({
        message: validation.error,
      });
    }


    const post = await createPostModel({
      ...validation.data,

      // Nunca confiar en userId enviado por cliente
      userId: req.user.id,
    });


    return res.status(201).json(post);


  } catch {

    return res.status(500).json({
      message: 'Error interno del servidor',
    });

  }
}


/**
 * PUT /posts/:id
 *
 * Solo:
 * - dueño del post
 * - administrador
 */
export async function updatePost(req, res) {
  try {

    const post = await getPostByIdModel(req.params.id);


    if (!post) {
      return res.status(404).json({
        message: 'Post no encontrado',
      });
    }


    const isOwner =
      post.userId === req.user.id;


    const isAdmin =
      req.user.role === 'admin';


    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        message:
          'No tienes permisos para modificar este post',
      });
    }


    const validation = validatePostData(
      req.body.title,
      req.body.content
    );


    if (validation.error) {
      return res.status(400).json({
        message: validation.error,
      });
    }


    const updatedPost = await updatePostModel(
      req.params.id,
      validation.data
    );


    return res.json(updatedPost);


  } catch {

    return res.status(500).json({
      message: 'Error interno del servidor',
    });

  }
}


/**
 * DELETE /posts/:id
 *
 * Solo:
 * - dueño del post
 * - administrador
 */
export async function deletePost(req, res) {
  try {

    const post = await getPostByIdModel(req.params.id);


    if (!post) {
      return res.status(404).json({
        message: 'Post no encontrado',
      });
    }


    const isOwner =
      post.userId === req.user.id;


    const isAdmin =
      req.user.role === 'admin';


    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        message:
          'No tienes permisos para eliminar este post',
      });
    }


    await deletePostModel(req.params.id);


    return res.json({
      message: 'Post eliminado correctamente',
    });


  } catch {

    return res.status(500).json({
      message: 'Error interno del servidor',
    });

  }
}