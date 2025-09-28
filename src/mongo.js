import { CONFIG } from './config.js';
import { log, warn } from './utils/logger.js';

let Runs = null;
let mongoEnabled = false;
let ObjectIdRef = null;

export async function initMongo() {
  if (!CONFIG.MONGO_URL) return { mongoEnabled, Runs, ObjectIdRef };

  const { MongoClient, ObjectId } = await import('mongodb');
  try {
    const client = new MongoClient(CONFIG.MONGO_URL, { ignoreUndefined: true });
    await client.connect();
    const db = client.db(CONFIG.MONGO_DB);
    Runs = db.collection(CONFIG.MONGO_COLL);
    await Runs.createIndex({ createdAt: -1 });
    mongoEnabled = true;
    ObjectIdRef = ObjectId;
    log(`[mongo] connected -> ${CONFIG.MONGO_URL} db=${CONFIG.MONGO_DB} coll=${CONFIG.MONGO_COLL}`);
  } catch (e) {
    warn('[mongo] connect failed, history disabled:', e.message);
  }

  return { mongoEnabled, Runs, ObjectIdRef };
}

export function getMongo() {
  return { mongoEnabled, Runs, ObjectIdRef };
}
