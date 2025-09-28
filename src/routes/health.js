import express from 'express';
import { CONFIG } from '../config.js';
import { getMongo } from '../mongo.js';
import { executePHP } from '../phpRunner.js'; // to reveal internal php path behavior if needed

const router = express.Router();

router.get('/health', (req, res) => {
  const { mongoEnabled } = getMongo();
  res.json({
    ok: true,
    platform: process.platform,
    php: CONFIG.PHP_BIN,
    timeoutCmd: executePHP({}).hasTimeoutCmd ?? undefined, // ignored, but keeps field similar
    mongo: mongoEnabled
  });
});

export default router;
