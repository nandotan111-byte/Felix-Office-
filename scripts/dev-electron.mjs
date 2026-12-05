import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const electronBinary = require('electron');

const child = spawn(String(electronBinary), ['.'], {
  stdio: 'inherit',
  env: {
    ...process.env,
    ELECTRON_DEV_URL: 'http://localhost:3000',
  },
});

child.on('exit', (code) => {
  process.exit(code ?? 0);
});
