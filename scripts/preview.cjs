// Local static preview of the clean URLs served by Vercel, with no SPA fallback.
const { createServer } = require('node:http');
const { readFile } = require('node:fs/promises');
const { extname, join } = require('node:path');
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json', '.zip': 'application/zip', '.pdf': 'application/pdf', '.xml': 'application/xml', '.txt': 'text/plain' };

function preview(directory) {
  return createServer(async (req, res) => {
    if (!req.url.startsWith('/') || req.url.includes('\\')) return res.writeHead(400).end();
    const { pathname, search } = new URL('http://localhost' + req.url);
    const clean = pathname.replace(/(?:\/index)?\.html$|\/$/, '') || '/';
    if (pathname !== clean && !clean.startsWith('//')) {
      res.writeHead(308, { Location: clean + search }).end();
      return;
    }
    const file = clean === '/' ? 'index.html' : extname(clean) ? clean : clean + '.html';
    try {
      if (!/^\/?[a-z0-9./-]+$/i.test(file) || file.includes('..')) throw Error();
      const data = await readFile(join(directory, file));
      res.writeHead(200, { 'Content-Type': types[extname(file)], 'Cache-Control': 'no-cache' }).end(data);
    } catch { res.writeHead(404).end('Stranica nije pronađena.'); }
  });
}
module.exports = preview;
if (require.main === module) {
  const port = Number(process.env.PORT || 8080);
  preview(join(__dirname, '../dist')).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}/`));
}
