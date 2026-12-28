import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..');
const distDir = path.join(repoRoot, '3d-folio', 'dist');

if (!fs.existsSync(path.join(distDir, 'index.html'))) {
  console.error(`Missing build output at ${distDir}. Run "npm run build:studio" first.`);
  process.exit(1);
}

const managedDirs = ['assets', 'dear-studio-monkeys', 'dear_studio_monkeys', 'double-stats', 'digital-game-design', 'rupee-merge', 'chromalock', 'co-stargaze', 'skygrid'];
const managedFiles = [
  'index.html',
  '404.html',
  'visuals.html',
  'visuals2d.html',
  'contact.html',
  'dear-studio-monkeys.html',
  'favicon.svg',
  'favicon-32x32.png',
  'favicon-180x180.png',
  'apple-touch-icon.png',
  '_redirects',
];

for (const dirName of managedDirs) {
  const src = path.join(distDir, dirName);
  const dest = path.join(repoRoot, dirName);
  if (!fs.existsSync(src)) continue;
  fs.rmSync(dest, { recursive: true, force: true });
  fs.cpSync(src, dest, { recursive: true });
}

for (const fileName of managedFiles) {
  const src = path.join(distDir, fileName);
  const dest = path.join(repoRoot, fileName);
  if (!fs.existsSync(src)) continue;
  fs.copyFileSync(src, dest);
}

console.log('Synced 3d-folio/dist into GitHub Pages root.');
