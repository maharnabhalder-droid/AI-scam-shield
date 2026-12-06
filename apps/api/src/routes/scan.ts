import { Router, type Request, type Response, type NextFunction } from 'express';
import { ScanRequestSchema, type ScanRequest } from '@scam-shield/shared';
import { validateBody } from '../middleware/validate.js';
import { runScanPipeline, type PipelineDeps } from '../services/pipeline.js';
import { logInfo } from '../utils/logger.js';

export function createScanRouter(deps: PipelineDeps): Router {
  const router = Router();

  router.post(
    '/scan',
    validateBody(ScanRequestSchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const payload = req.body as ScanRequest;
        const result = await runScanPipeline(payload, deps);
        logInfo('Scan completed', {
          requestId: req.requestId,
          inputType: payload.type,
          verdict: result.verdict,
          cached: result.cached,
          source: result.source,
        });
        res.json(result);
      } catch (err) {
        next(err);
      }
    },
  );

  router.post(
    '/scan/stream',
    validateBody(ScanRequestSchema),
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const payload = req.body as ScanRequest;
        res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache, no-transform');
        res.setHeader('Connection', 'keep-alive');
        res.flushHeaders();

        const sendEvent = (event: string, data: unknown) => {
          res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
        };

        const result = await runScanPipeline(payload, deps, {
          onStage: (stage) => sendEvent('stage', { stage }),
          onToken: (chunk) => sendEvent('token', { chunk }),
        });

        sendEvent('result', result);
        res.end();
      } catch (err) {
        if (res.headersSent) {
          res.write(
            `event: error\ndata: ${JSON.stringify({ code: 'STREAM_ERROR', message: 'Scan failed.' })}\n\n`,
          );
          res.end();
          return;
        }
        next(err);
      }
    },
  );

  return router;
}
