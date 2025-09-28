import express from 'express';
import { CONFIG } from '../config.js';
import { createWorkdir, cleanup } from '../runtime.js';
import { executePHP } from '../phpRunner.js';
import { getMongo } from '../mongo.js';
import { maskLarge } from '../utils/sanitize.js';

const router = express.Router();
router.post('/run', express.json({ limit: '1mb' }), async (req, res) => {
  const t0 = Date.now();
  let workDir;
  try {
    const code = String(req.body?.code ?? '');
    const stdinText = String(req.body?.stdin ?? '');

    if (!code) return res.status(400).json({ error: '代码为空' });
    if (code.length > CONFIG.MAX_CODE_SIZE) return res.status(413).json({ error: '代码过长' });
    if (stdinText.length > CONFIG.MAX_STDIN_SIZE) return res.status(413).json({ error: '输入过长' });

    const { dir } = await createWorkdir();
    workDir = dir;

    const result = await executePHP({ workDir, code, stdinText });

    const payload = {
      stdout: result.stdout,
      stderr: result.stderr,
      exitCode: result.exitCode,
      signal: result.signal,
      timeMs: Date.now() - t0,
      timedOut: result.timedOut,
      memoryLimitHit: result.memoryLimitHit
    };

    const { mongoEnabled, Runs } = getMongo();
    if (mongoEnabled && Runs) {
      try {
        const doc = {
          code: maskLarge(code, CONFIG.MAX_CODE_SIZE),
          stdin: maskLarge(stdinText, CONFIG.MAX_STDIN_SIZE),
          stdout: payload.stdout,
          stderr: payload.stderr,
          exitCode: payload.exitCode,
          signal: payload.signal,
          timeMs: payload.timeMs,
          timedOut: payload.timedOut,
          memoryLimitHit: payload.memoryLimitHit,
          platform: process.platform,
          php: CONFIG.PHP_BIN,
          ip: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
          ua: req.get('user-agent'),
          createdAt: new Date()
        };
        const r = await Runs.insertOne(doc);
        payload.runId = String(r.insertedId);
      } catch (e) {
        // do not block main flow
      }
    }

    await cleanup(workDir);
    res.json(payload);
  } catch (e) {
    if (workDir) await cleanup(workDir);
    res.status(500).json({ error: String(e.message || e) });
  }
});

export default router;
