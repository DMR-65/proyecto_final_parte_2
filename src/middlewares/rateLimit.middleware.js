import { rateLimit } from 'express-rate-limit';


const defaultOptions = {
  standardHeaders: true,
  legacyHeaders: false,

  handler: (req, res) => {
    return res.status(429).json({
      message:
        'Demasiadas solicitudes. Intenta nuevamente más tarde.',
    });
  },
};


/**
 * Rate limit general de la API.
 *
 * Máximo:
 * 300 solicitudes por IP cada 15 minutos.
 */
export const apiLimiter = rateLimit({
  ...defaultOptions,

  windowMs:
    15 * 60 * 1000,

  limit: 300,

  message: {
    message:
      'Has excedido el límite de solicitudes de la API.',
  },
});


/**
 * Rate limit para autenticación.
 *
 * Protege endpoints como:
 * - login
 *
 * Máximo:
 * 10 intentos por IP cada 15 minutos.
 *
 * Los login exitosos no consumen intentos.
 */
export const authLimiter = rateLimit({
  ...defaultOptions,

  windowMs:
    15 * 60 * 1000,

  limit: 10,

  skipSuccessfulRequests: true,

  handler: (req, res) => {
    return res.status(429).json({
      message:
        'Demasiados intentos de inicio de sesión. Intenta nuevamente en 15 minutos.',
    });
  },
});


/**
 * Rate limit para registro.
 *
 * Máximo:
 * 20 registros por IP cada hora.
 */
export const registerLimiter = rateLimit({
  ...defaultOptions,

  windowMs:
    60 * 60 * 1000,

  limit: 20,

  handler: (req, res) => {
    return res.status(429).json({
      message:
        'Demasiados registros desde esta IP. Intenta nuevamente más tarde.',
    });
  },
});