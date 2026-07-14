import bcrypt from 'bcrypt';

import {
  getAllUsers,
  getUserById as getUserByIdModel,
  getUserByEmail,
  getPostsByUserId,
  createUser as createUserModel,
  updateUser as updateUserModel,
  deleteUser as deleteUserModel,
} from '../models/user.model.js';

import {
  sanitizeString,
  sanitizeEmail,
  hasControlChars,
  hasHtmlTags,
} from '../utils/sanitize.js';


function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}


function isValidPassword(password) {
  return (
    typeof password === 'string' &&
    password.length >= 8 &&
    /[a-zA-Z]/.test(password) &&
    /\d/.test(password)
  );
}


/**
 * Registro público
 */
export async function createUser(req, res) {
  try {
    const {
      name,
      email,
      password,
    } = req.body;


    if (!email || !password) {
      return res.status(400).json({
        message: 'Email y password son obligatorios',
      });
    }


    const cleanName = sanitizeString(name);
    const cleanEmail = sanitizeEmail(email);


    if (
      hasControlChars(cleanName) ||
      hasHtmlTags(cleanName) ||
      hasControlChars(cleanEmail) ||
      hasHtmlTags(cleanEmail)
    ) {
      return res.status(400).json({
        message: 'Datos inválidos',
      });
    }


    if (cleanName.length < 2) {
      return res.status(400).json({
        message: 'El nombre debe tener al menos 2 caracteres',
      });
    }


    if (!isValidEmail(cleanEmail)) {
      return res.status(400).json({
        message: 'Email inválido',
      });
    }


    if (!isValidPassword(password)) {
      return res.status(400).json({
        message:
          'La contraseña debe tener mínimo 8 caracteres e incluir letras y números',
      });
    }


    const existingUser = await getUserByEmail(cleanEmail);

    if (existingUser) {
      return res.status(409).json({
        message: 'El email ya está registrado',
      });
    }


    const hashedPassword = await bcrypt.hash(
      password,
      10
    );


    const user = await createUserModel({
      name: cleanName,
      email: cleanEmail,
      password: hashedPassword,

      // Siempre definido por backend
      role: 'user',
    });


    return res.status(201).json(user);


  } catch (error) {

    return res.status(500).json({
      message: 'Error interno del servidor',
    });

  }
}


/**
 * Lista usuarios sin password
 */
export async function getUsers(req, res) {
  try {

    const users = await getAllUsers();

    return res.json(users);

  } catch {

    return res.status(500).json({
      message: 'Error interno del servidor',
    });

  }
}


/**
 * Usuario por ID sin password
 */
export async function getUserById(req, res) {
  try {

    const user = await getUserByIdModel(req.params.id);


    if (!user) {
      return res.status(404).json({
        message: 'Usuario no encontrado',
      });
    }


    return res.json(user);

  } catch {

    return res.status(500).json({
      message: 'Error interno del servidor',
    });

  }
}


/**
 * Posts de usuario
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
 * Actualización protegida
 */
export async function updateUser(req, res) {
  try {

    const id = parseInt(req.params.id, 10);

    const isOwner = req.user.id === id;
    const isAdmin = req.user.role === 'admin';


    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        message: 'No tienes permisos',
      });
    }


    const {
      name,
      password,
      role,
    } = req.body;


    const data = {};


    if (name !== undefined) {

      const cleanName = sanitizeString(name);

      if (
        hasControlChars(cleanName) ||
        hasHtmlTags(cleanName)
      ) {
        return res.status(400).json({
          message: 'Nombre inválido',
        });
      }


      if (cleanName.length < 2) {
        return res.status(400).json({
          message: 'Nombre demasiado corto',
        });
      }


      data.name = cleanName;
    }


    if (password !== undefined) {

      if (!isValidPassword(password)) {
        return res.status(400).json({
          message: 'Password inválido',
        });
      }


      data.password = await bcrypt.hash(
        password,
        10
      );
    }


    if (role !== undefined) {

      if (!isAdmin) {
        return res.status(403).json({
          message:
            'Solo un administrador puede cambiar roles',
        });
      }


      data.role = role;
    }


    const updatedUser = await updateUserModel(
      id,
      data
    );


    return res.json(updatedUser);


  } catch {

    return res.status(500).json({
      message: 'Error interno del servidor',
    });

  }
}


/**
 * Eliminación de usuario
 * La autorización queda en las rutas.
 */
export async function deleteUser(req, res) {
  try {

    await deleteUserModel(req.params.id);


    return res.json({
      message: 'Usuario eliminado correctamente',
    });


  } catch {

    return res.status(500).json({
      message: 'Error interno del servidor',
    });

  }
}