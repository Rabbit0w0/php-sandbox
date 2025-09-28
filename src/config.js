import os from 'os';

export const CONFIG = {
  RUN_TIMEOUT_MS: Number(process.env.RUN_TIMEOUT_MS || 5000),
  PHP_BIN: process.env.PHP_BIN || (process.platform === 'win32' ? 'php.exe' : 'php'),
  MEMORY_LIMIT: process.env.PHP_MEMORY_LIMIT || '64M',
  STATIC_DIR: process.env.STATIC_DIR || 'public',
  PORT: Number(process.env.PORT || 3000),
  MAX_CODE_SIZE: Number(process.env.MAX_CODE_SIZE || 200_000),
  MAX_STDIN_SIZE: Number(process.env.MAX_STDIN_SIZE || 200_000),
  KEEP_FILES: process.env.KEEP_FILES === '1',
  DISABLED_FUNCS: [
    'exec','shell_exec','system','passthru','proc_open','popen',
    'curl_exec','curl_multi_exec',
    'apache_child_terminate','pcntl_*',
    'dl','putenv','symlink','link','imap_open'
  ].join(','),
  RUNTIME_ROOT: `${os.tmpdir()}/php-sandbox`,
  MONGO_URL: process.env.MONGO_URL || '',
  MONGO_DB: process.env.MONGO_DB || 'php_runner',
  MONGO_COLL: process.env.MONGO_COLL || 'runs'
};
