import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';

async function list(directory) {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  return (
    await Promise.all(
      entries.map((entry) =>
        entry.isDirectory()
          ? list(path.join(directory, entry.name))
          : path.join(directory, entry.name),
      ),
    )
  ).flat();
}
export async function sourceFingerprint() {
  const files = [
    ...(await list('src')),
    ...(await list('public')),
    'index.html',
    'package.json',
    'package-lock.json',
    'tsconfig.json',
    'vite.config.ts',
  ].sort();
  const hash = createHash('sha256');
  for (const file of files) {
    hash.update(file);
    hash.update(await fs.readFile(file));
  }
  return hash.digest('hex');
}
if (process.argv.includes('--record-build')) {
  await fs.mkdir('artifacts/qa', { recursive: true });
  await fs.writeFile(
    'artifacts/qa/build.json',
    JSON.stringify(
      {
        passed: true,
        sourceFingerprint: await sourceFingerprint(),
        builtAt: new Date().toISOString(),
      },
      null,
      2,
    ),
  );
}
