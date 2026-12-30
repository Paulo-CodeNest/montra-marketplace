import { copyFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = process.cwd();
const webDir = resolve(root, 'www');

await mkdir(webDir, { recursive: true });
await copyFile(resolve(root, 'index.html'), resolve(webDir, 'index.html'));
await copyFile(resolve(root, 'favicon.svg'), resolve(webDir, 'favicon.svg'));

console.log('Montra web entry and favicon copied to www/.');
