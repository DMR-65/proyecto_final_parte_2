import { SignJWT, jwtVerify } from 'jose';

const isProduction = process.env.NODE_ENV === 'production';

const jwtSecret = process.env.JWT_SECRET;

if (isProduction && !jwtSecret) {
  throw new Error(
    'JWT_SECRET is required when NODE_ENV=production'
  );
}

if (!jwtSecret && !isProduction) {
  console.warn(
    '[WARNING] JWT_SECRET is not defined. Using development fallback secret.'
  );
}

const secret = new TextEncoder().encode(
  jwtSecret || 'development-only-secret-change-this'
);

export const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: isProduction,
  sameSite: 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 días
};

/**
 * Crea un JWT firmado con HS256.
 *
 * @param {Object} payload
 * @returns {Promise<string>}
 */
export async function createToken(payload) {
  return new SignJWT(payload)
    .setProtectedHeader({
      alg: 'HS256',
    })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secret);
}

/**
 * Verifica un JWT.
 *
 * @param {string} token
 * @returns {Promise<Object|null>}
 */
export async function verifyToken(token) {
  try {
    const { payload } = await jwtVerify(token, secret);

    return payload;
  } catch {
    return null;
  }
}

/**
 * Genera un token de autenticación para guardar en cookie.
 *
 * Solo incluye información necesaria para identificar al usuario.
 *
 * @param {Object} user
 * @returns {Promise<string>}
 */
export async function generateAuthCookie(user) {
  return createToken({
    id: user.id,
    email: user.email,
    role: user.role,
  });
}