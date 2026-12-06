import { Router } from 'express';

export function createHealthRouter(): Router {
  const router = Router();
  router.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'ai-scam-shield-api', timestamp: new Date().toISOString() });
  });
  return router;
}
