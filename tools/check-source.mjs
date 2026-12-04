import fs from 'node:fs/promises';
import path from 'node:path';

async function files(directory) {
  return (
    await Promise.all(
      (await fs.readdir(directory, { withFileTypes: true })).map((entry) =>
        entry.isDirectory()
          ? files(path.join(directory, entry.name))
          : path.join(directory, entry.name),
      ),
    )
  ).flat();
}
const failures = [];
const forbidden =
  /illoca|tally\.so|__NUXT|_nuxt\/|dangerouslySetInnerHTML|data-v-[a-f0-9]+|sourceMappingURL|webpack/gi;
for (const file of [...(await files('src')), 'index.html']) {
  const text = await fs.readFile(file, 'utf8');
  if (forbidden.test(text)) failures.push(`Legacy source marker in ${file}`);
  forbidden.lastIndex = 0;
  if (/from ['"]vue['"]/.test(text))
    failures.push(`Legacy UI dependency in ${file}`);
}
for (const file of await files('public')) {
  const bytes = await fs.readFile(file);
  if (/illoca|tally\.so|unseen/i.test(bytes.toString('latin1')))
    failures.push(`Legacy branding in ${file}`);
}
for (const directory of ['_nuxt', 'app', 'migration', 'reference']) {
  try {
    await fs.access(directory);
    failures.push(`Migration artifact remains at project root: ${directory}`);
  } catch {}
}
if (failures.length) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
} else
  console.log(
    'Source and public assets are free of legacy branding and runtime wrappers.',
  );
