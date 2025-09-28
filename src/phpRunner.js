import { spawn, spawnSync } from 'child_process';
import path from 'path';
import fs from 'fs/promises';
import { CONFIG } from './config.js';

// Detect `timeout` on POSIX
const HAS_TIMEOUT =
  process.platform !== 'win32' &&
  (() => {
    try { return spawnSync('timeout', ['--version'], { stdio: 'ignore' }).status === 0; }
    catch { return false; }
  })();

function buildPhpArgs(workDir, scriptPath) {
  return [
    '-n',
    '-d', `memory_limit=${CONFIG.MEMORY_LIMIT}`,
    '-d', `disable_functions=${CONFIG.DISABLED_FUNCS}`,
    '-d', `open_basedir=${workDir}`,
    scriptPath
  ];
}

function spawnRunner({ workDir, scriptPath }) {
  const phpArgs = buildPhpArgs(workDir, scriptPath);

  if (HAS_TIMEOUT) {
    const secs = Math.max(1, Math.floor(CONFIG.RUN_TIMEOUT_MS / 1000));
    const args = ['--signal=KILL', String(secs), CONFIG.PHP_BIN, ...phpArgs];
    return spawn('timeout', args, { cwd: workDir, env: { PATH: process.env.PATH, LANG: 'C.UTF-8' } });
  }

  return spawn(CONFIG.PHP_BIN, phpArgs, { cwd: workDir, env: { PATH: process.env.PATH, LANG: 'C.UTF-8' } });
}

export async function executePHP({ workDir, code, stdinText }) {
  const scriptPath = path.join(workDir, 'main.php');
  await fs.writeFile(scriptPath, code, { mode: 0o644 });

  const child = spawnRunner({ workDir, scriptPath });

  let stdout = '', stderr = '', timedOut = false;
  child.stdout.on('data', (d) => { stdout += d.toString(); });
  child.stderr.on('data', (d) => { stderr += d.toString(); });

  // write stdin
  child.stdin.write(stdinText ?? '');
  child.stdin.end();

  const killer = setTimeout(() => {
    timedOut = true;
    try { child.kill('SIGKILL'); } catch {}
  }, CONFIG.RUN_TIMEOUT_MS + 250);

  const { exitCode, signal } = await new Promise((resolve, reject) => {
    child.on('error', reject);
    child.on('close', (code, sig) => resolve({ exitCode: code, signal: sig }));
  });

  clearTimeout(killer);

  return {
    stdout,
    stderr,
    exitCode,
    signal,
    timedOut,
    memoryLimitHit: /Allowed memory size of/i.test(stderr),
    hasTimeoutCmd: HAS_TIMEOUT
  };
}
