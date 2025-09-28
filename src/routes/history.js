import express from 'express';
import { getMongo } from '../mongo.js';

const router = express.Router();

router.get('/history', async (req, res) => {
  const { mongoEnabled, Runs } = getMongo();
  if (!mongoEnabled || !Runs) return res.status(404).json({ error: 'history disabled' });
  const limit = Math.min(Number(req.query.limit || 20), 100);
  const projection = { code: 1, stdout: 1, stderr: 1, timeMs: 1, exitCode: 1, timedOut: 1, createdAt: 1 };
  const list = await Runs.find({}, { projection }).sort({ createdAt: -1 }).limit(limit).toArray();
  res.json({ items: list });
});

router.get('/history/:id', async (req, res) => {
  const { mongoEnabled, Runs, ObjectIdRef } = getMongo();
  if (!mongoEnabled || !Runs) return res.status(404).json({ error: 'history disabled' });
  try {
    const doc = await Runs.findOne({ _id: new ObjectIdRef(req.params.id) });
    if (!doc) return res.status(404).json({ error: 'not found' });
    res.json(doc);
  } catch {
    res.status(400).json({ error: 'invalid id' });
  }
});

export default router;
