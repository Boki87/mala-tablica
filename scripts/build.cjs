const { createHash } = require('node:crypto');
const { mkdirSync, readFileSync, rmSync, writeFileSync } = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const output = path.join(root, 'dist');
const files = [
  'index.html', 'pwa.js', 'manifest.webmanifest', 'sw.js',
  'icons/icon-192.png', 'icons/icon-512.png',
  'icons/maskable-512.png', 'icons/apple-touch-icon.png'
];
const contents = new Map(files.map(file => [file, readFileSync(path.join(root, file))]));
const hash = createHash('sha256');
for (const [file, content] of contents) {
  hash.update(file).update('\0').update(String(content.length)).update('\0').update(content);
}
const version = hash.digest('hex').slice(0, 20);
const worker = contents.get('sw.js').toString();
const declaration = /^const CACHE_NAME = .*;$/m;
if (!declaration.test(worker)) throw new Error('Service worker cache declaration not found');
contents.set('sw.js', Buffer.from(worker.replace(declaration, `const CACHE_NAME = \`${'${CACHE_PREFIX}'}${version}\`;`)));

rmSync(output, { recursive: true, force: true });
for (const [file, content] of contents) {
  const destination = path.join(output, file);
  mkdirSync(path.dirname(destination), { recursive: true });
  writeFileSync(destination, content);
}
process.stdout.write(`Built ${files.length} app files in dist/ (offline version ${version}).\n`);
