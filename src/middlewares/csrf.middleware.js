import crypto from 'crypto';


const isProduction =
  process.env.NODE_ENV === 'production';


/**
 * Genera y entrega el token CSRF al cliente.
 *
 * La cookie NO puede ser httpOnly porque el frontend
 * necesita leerla para enviarla en el header x-csrf-token.
 */
export function issueCsrfToken(req, res, next) {

  const existingToken = req.cookies?.csrfToken;


  if (!existingToken) {

    const csrfToken = crypto
      .randomBytes(32)
      .toString('hex');


    res.cookie(
      'csrfToken',
      csrfToken,
      {
        httpOnly: false,
        secure: isProduction,
        sameSite: 'strict',
      }
    );
  }


  next();
}


/**
 * Valida el token CSRF en requests que modifican estado.
 *
 * Requiere que:
 *
 * Cookie:
 * csrfToken=<token>
 *
 * Header:
 * x-csrf-token=<mismo-token>
 */
export function csrfProtection(req, res, next) {

  const safeMethods = [
    'GET',
    'HEAD',
    'OPTIONS',
  ];


  if (safeMethods.includes(req.method)) {
    return next();
  }


  const cookieToken =
    req.cookies?.csrfToken;


  const headerToken =
    req.headers['x-csrf-token'];


  if (
    !cookieToken ||
    !headerToken
  ) {
    return res.status(403).json({
      message: 'CSRF token inválido',
    });
  }


  try {

    const cookieBuffer =
      Buffer.from(cookieToken);


    const headerBuffer =
      Buffer.from(headerToken);


    if (
      cookieBuffer.length !== headerBuffer.length ||
      !crypto.timingSafeEqual(
        cookieBuffer,
        headerBuffer
      )
    ) {
      return res.status(403).json({
        message: 'CSRF token inválido',
      });
    }


    next();


  } catch {

    return res.status(403).json({
      message: 'CSRF token inválido',
    });

  }
}