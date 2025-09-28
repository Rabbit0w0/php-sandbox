import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { CONFIG } from './config.js';
import { initMongo } from './mongo.js';
import { ensureRuntimeRoot } from './runtime.js';
import health from './routes/health.js';
import runRoute from './routes/run.js';
import history from './routes/history.js';
import { log } from './utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function createServer() {
  await initMongo();
  ensureRuntimeRoot();

  const app = express();

  // Static
  const staticDir = path.join(__dirname, '..', CONFIG.STATIC_DIR);
  app.use(express.static(staticDir));

  // Routes
  app.use(health);
  app.use(runRoute);
  app.use(history);

  app.get('/', (req, res) => {
    res.sendFile(path.join(staticDir, 'index.html'));
  });

  return app;
}

if (process.env.NODE_ENV !== 'test') {
  const app = await createServer();
  app.listen(CONFIG.PORT, () => {
    log(`PHP runner ready on http://localhost:${CONFIG.PORT} (platform=${process.platform}, php=${CONFIG.PHP_BIN})`);
    log(`Static dir: ${path.join(__dirname, '..', CONFIG.STATIC_DIR)}`);
  });
}
