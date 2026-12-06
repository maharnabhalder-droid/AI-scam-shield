import compression from 'compression';
import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import type { AppConfig } from './config.js';
import { errorHandler } from './middleware/error-handler.js';
import { createScanRateLimiter, generalRateLimiter } from './middleware/rate-limit.js';
import { requestIdMiddleware } from './middleware/request-id.js';
import { createHealthRouter } from './routes/health.js';
import { createScanRouter } from './routes/scan.js';
import { LruTtlCache } from './services/cache.js';
import { createGeminiClient, type GeminiClient } from './services/gemini.js';

export interface AppDependencies {
  config: AppConfig;
  geminiClient?: GeminiClient;
  cache?: LruTtlCache;
  scanRateLimitPerMin?: number;
}

export function createApp(deps: AppDependencies): Express {
  const app = express();
  const allowedOrigins = deps.config.ALLOWED_ORIGIN.split(',').map((o) => o.trim());

  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(requestIdMiddleware);
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );
  app.use(
    cors({
      origin: (origin, cb) => {
        if (!origin || allowedOrigins.includes(origin)) {
          cb(null, true);
          return;
        }
        cb(new Error('Origin not allowed by CORS'));
      },
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'X-Request-Id'],
    }),
  );
  app.use(compression());
  app.use(express.json({ limit: '7mb' }));
  app.use((req, res, next) => {
    req.setTimeout(25_000);
    res.setTimeout(25_000);
    next();
  });

  app.use(generalRateLimiter);
  app.use('/api', createHealthRouter());

  const cache = deps.cache ?? new LruTtlCache();
  const gemini =
    deps.geminiClient ?? createGeminiClient(deps.config.GEMINI_API_KEY, deps.config.GEMINI_MODEL);

  app.use(
    '/api',
    createScanRateLimiter(deps.scanRateLimitPerMin ?? 20),
    createScanRouter({ cache, gemini }),
  );

  app.use((_req, res) => {
    res.status(404).json({
      error: { code: 'NOT_FOUND', message: 'Endpoint not found.' },
    });
  });

  app.use(errorHandler);
  return app;
}
