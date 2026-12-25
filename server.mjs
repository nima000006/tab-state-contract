import http from 'node:http';
import { readFile } from 'node:fs/promises';
const ports = [Number(process.env.PORT_A || 41791), Number(process.env.PORT_B || 41792)];
if (ports.some(p => !Number.isInteger(p) || p <= 0 || p >= 65536) || ports[0] === ports[1]) {
  throw new Error('Choose two different valid TCP ports');
}
const assets = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/app.js', ['dist/app.js', 'text/javascript; charset=utf-8']]
]);
const servers = ports.map((port, index) => {
  const peer = 'http://127.0.0.1:' + ports[1 - index];
  const server = http.createServer(async (req, res) => {
    try {
      const pathname = new URL(req.url || '/', 'http://127.0.0.1:' + port).pathname;
      const asset = assets.get(pathname);
      if (!asset || req.method !== 'GET') {
        res.writeHead(404).end('Not found');
        return;
      }
      const content = await readFile(new URL(asset[0], import.meta.url), 'utf8');
      res.writeHead(200, {
        'content-type': asset[1], 'cache-control': 'no-store',
        'content-security-policy': "default-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'"
      });
      res.end(pathname === '/' ? content.replace('__PEER_ORIGIN__', peer) : content);
    } catch (error) {
      res.writeHead(500).end('Build first with npm run build.');
      console.error(error);
    }
  });
  server.listen(port, '127.0.0.1', () => console.log('Demo origin http://127.0.0.1:' + port));
  return server;
});
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    for (const server of servers) server.close();
  });
}
