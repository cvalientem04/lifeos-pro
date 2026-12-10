import { cp, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const mobileDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const repoDir = path.resolve(mobileDir, '..');
const webDir = path.join(mobileDir, 'www');

await mkdir(webDir, { recursive: true });

for (const entry of ['index.html', 'manifest.json', 'service-worker.js', 'css', 'img', 'js']) {
  await cp(path.join(repoDir, entry), path.join(webDir, entry), { recursive: true, force: true });
}

if (existsSync(path.join(mobileDir, 'android'))) {
  await cp(
    path.join(mobileDir, 'native-config', 'healthfitness.config.json'),
    path.join(mobileDir, 'android', 'healthfitness.config.json')
  );
}

console.log(`LifeOS web assets copied to ${webDir}`);
