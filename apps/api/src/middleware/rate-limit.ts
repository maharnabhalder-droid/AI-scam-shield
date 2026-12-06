import rateLimit from 'express-rate-limit';

export const generalRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many requests. Please wait a minute and try again.',
    },
  },
});

export function createScanRateLimiter(maxPerMinute = 20) {
  return rateLimit({
    windowMs: 60 * 1000,
    max: maxPerMinute,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: {
        code: 'SCAN_RATE_LIMITED',
        message: 'Scan limit reached. Please wait a minute before scanning again.',
      },
    },
  });
}
