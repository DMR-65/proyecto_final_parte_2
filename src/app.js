import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';

import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import postRoutes from './routes/post.routes.js';

import { apiLimiter } from './middlewares/rateLimit.middleware.js';

import {
  issueCsrfToken,
  csrfProtection,
} from './middlewares/csrf.middleware.js';

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const allowedOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean);

app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
        frameAncestors: ["'none'"],
      },
    },
  })
);

app.use(
  express.json({
    limit: '100kb',
  })
);

app.use(cookieParser());

app.use(
  cors({
    credentials: true,
    origin(origin, callback) {
      if (!origin) {
        return callback(null, true);
      }

      const host = `${reqProtocol(origin)}://${new URL(origin).host}`;

      if (origin === host) {
        return callback(null, true);
      }

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(null, false);
    },
  })
);

app.use(apiLimiter);

app.use(issueCsrfToken);
app.use(csrfProtection);

app.use(
  express.static(
    path.join(__dirname, 'public')
  )
);

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/posts', postRoutes);

app.get('/', (req, res) => {
  res.sendFile(
    path.join(__dirname, 'public', 'index.html')
  );
});

app.use((err, req, res, next) => {
  console.error(err);

  res.status(500).json({
    message: 'Error interno del servidor',
  });
});

function reqProtocol(origin) {
  return new URL(origin).protocol.replace(':', '');
}

export default app;