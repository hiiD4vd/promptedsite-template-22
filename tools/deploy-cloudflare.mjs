import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

const envPath = resolve(import.meta.dirname, '../../promptedsite/.env.cloudflare-deploy.local');
const cloud = Object.fromEntries(readFileSync(envPath, 'utf8').split(/\r?\n/).flatMap(line => {
  const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
  return match ? [[match[1], match[2]]] : [];
}));
if (!cloud.CLOUDFLARE_API_TOKEN || !/^[a-f0-9]{32}$/.test(cloud.CLOUDFLARE_ACCOUNT_ID ?? '')) {
  throw new Error('Cloudflare deployment configuration is incomplete');
}
if (Number(process.versions.node.split('.')[0]) < 22) {
  throw new Error('Use Node 24 before deploying: nvm use');
}
const env = { ...process.env, CLOUDFLARE_API_TOKEN: cloud.CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID: cloud.CLOUDFLARE_ACCOUNT_ID };
function run(command, args) {
  const result = spawnSync(command, args, { cwd: resolve(import.meta.dirname, '..'), env, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
run('npm', ['run', 'build']);
run('node', ['node_modules/wrangler/bin/wrangler.js', 'deploy', ...process.argv.slice(2)]);
