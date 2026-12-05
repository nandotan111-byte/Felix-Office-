import fs from 'node:fs';
import path from 'node:path';

const distElectronDir = path.resolve(process.cwd(), 'dist-electron');
if (!fs.existsSync(distElectronDir)) {
  fs.mkdirSync(distElectronDir, { recursive: true });
}

fs.writeFileSync(
  path.join(distElectronDir, 'package.json'),
  JSON.stringify({ type: 'commonjs' }, null, 2) + '\n',
  'utf8'
);

console.log('Prepared dist-electron/package.json (type: commonjs)');
