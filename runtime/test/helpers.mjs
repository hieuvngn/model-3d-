import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const PUBLIC = path.resolve(HERE, '../../apps/launcher-demo/public');

export async function serveAssets({ failFirst = {}, failAlways = [] } = {}) {
  const counts = new Map();
  const requests = [];
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const key = url.pathname;
    requests.push({ url: req.url, key });
    const count = (counts.get(key) ?? 0) + 1;
    counts.set(key, count);

    if (failAlways.some((pattern) => key.includes(pattern))) {
      res.writeHead(500);
      res.end('boom');
      return;
    }
    const failTimes = Object.entries(failFirst).find(([pattern]) => key.includes(pattern))?.[1] ?? 0;
    if (count <= failTimes) {
      res.writeHead(503);
      res.end('retry');
      return;
    }
    if (key === '/assets/manifest.json') {
      const body = fs.readFileSync(path.join(PUBLIC, 'assets/manifest.json'));
      res.writeHead(200, { 'content-type': 'application/json', 'content-length': body.length });
      res.end(body);
      return;
    }
    const file = path.join(PUBLIC, key);
    if (!file.startsWith(PUBLIC) || !fs.existsSync(file)) {
      res.writeHead(404);
      res.end('not found');
      return;
    }
    const body = fs.readFileSync(file);
    res.writeHead(200, {
      'content-type': key.endsWith('.glb') ? 'model/gltf-binary' : 'application/octet-stream',
      'content-length': body.length,
    });
    res.end(body);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  return {
    origin: `http://127.0.0.1:${port}`,
    counts,
    requests,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}

export function installBrowserShims() {
  if (typeof globalThis.createImageBitmap === 'undefined') {
    globalThis.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
  }
  if (typeof globalThis.Image === 'undefined') {
    globalThis.Image = class Image {
      constructor() {
        this.height = 1;
        this.width = 1;
      }
      set src(_value) {
        queueMicrotask(() => this.onload?.());
      }
    };
  }
}
