import { createApp } from './app.js';
import { loadConfig } from './config.js';
import { logInfo } from './utils/logger.js';

const config = loadConfig();
const app = createApp({ config });

app.listen(config.PORT, () => {
  logInfo('AI Scam Shield API listening', {
    port: config.PORT,
    env: config.NODE_ENV,
  });
});
