import { verifyToken } from '../config/jwt.js';
import { getUserById } from '../models/user.model.js';

/**
 * Middleware de autenticación obligatoria.
 *
 * Flujo:
 * 1. Lee la cookie "token".
 * 2. Verifica el JWT.
 * 3. Obtiene el usuario actualizado desde la BD.
 * 4. Guarda el usuario en req.user.
 */
export async function isAuthenticated(req, res, next) {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        message: 'Authentication required',
      });
    }

    const payload = await verifyToken(token);

    if (!payload) {
      return res.status(401).json({
        message: 'Invalid or expired token',
      });
    }

    const user = await getUserById(payload.id);

    if (!user) {
      return res.status(401).json({
        message: 'User not found',
      });
    }

    req.user = user;

    next();
  } catch (error) {
    return res.status(401).json({
      message: 'Authentication failed',
    });
  }
}

/**
 * Middleware de autorización por roles.
 *
 * Uso:
 * hasRole('admin')
 * hasRole('admin', 'moderator')
 */
export function hasRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        message: 'Authentication required',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'Forbidden',
      });
    }

    next();
  };
}

/**
 * Middleware de autenticación opcional.
 *
 * Si existe un token válido:
 * - carga req.user.
 *
 * Si no existe o es inválido:
 * - continúa normalmente.
 */
export async function optionalAuth(req, res, next) {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return next();
    }

    const payload = await verifyToken(token);

    if (!payload) {
      return next();
    }

    const user = await getUserById(payload.id);

    if (user) {
      req.user = user;
    }

    next();
  } catch {
    next();
  }
}