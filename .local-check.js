const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const zlib = require("node:zlib");

const root = process.cwd();
const outputDirectory = path.join(root, "icons");
fs.mkdirSync(outputDirectory, { recursive: true });

function crc32(data) {
  let crc = 0xffffffff;
  for (const byte of data) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const name = Buffer.from(type);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(crc32(Buffer.concat([name, data])));
  return Buffer.concat([length, name, data, checksum]);
}

function writeIcon(size) {
  const pixels = Buffer.alloc((size * 4 + 1) * size);
  const scale = size / 512;
  for (let y = 0; y < size; y += 1) {
    const row = y * (size * 4 + 1);
    pixels[row] = 0;
    for (let x = 0; x < size; x += 1) {
      const px = x / scale;
      const py = y / scale;
      const edgeX = Math.max(112 - px, 0, px - 400);
      const edgeY = Math.max(112 - py, 0, py - 400);
      const rounded = edgeX * edgeX + edgeY * edgeY <= 112 * 112;
      const distance = Math.hypot(px - 256, py - 256);
      const ring = Math.abs(distance - 176) <= 4;
      const vertical = px >= 194 && px <= 237 && py >= 137 && py <= 375;
      const top = px >= 194 && px <= 369 && py >= 137 && py <= 174;
      const middle = px >= 194 && px <= 350 && py >= 246 && py <= 283;
      const gold = ring || vertical || top || middle;
      const index = row + 1 + x * 4;
      pixels[index] = gold ? 214 : rounded ? 91 : 0;
      pixels[index + 1] = gold ? 167 : rounded ? 23 : 0;
      pixels[index + 2] = gold ? 86 : rounded ? 37 : 0;
      pixels[index + 3] = rounded ? 255 : 0;
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8;
  header[9] = 6;
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk("IHDR", header),
    pngChunk("IDAT", zlib.deflateSync(pixels)),
    pngChunk("IEND", Buffer.alloc(0))
  ]);
  fs.writeFileSync(path.join(outputDirectory, `foodora-${size}.png`), png);
}

writeIcon(192);
writeIcon(512);

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/manifest+json",
  ".svg": "image/svg+xml",
  ".png": "image/png"
};
http.createServer((request, response) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
  } catch {
    response.writeHead(400).end();
    return;
  }
  const file = path.resolve(root, `.${pathname === "/" ? "/index.html" : pathname}`);
  if (!file.startsWith(`${root}${path.sep}`)) {
    response.writeHead(403).end();
    return;
  }
  fs.readFile(file, (error, data) => {
    if (error) {
      response.writeHead(404).end("Not found");
      return;
    }
    response.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream" });
    response.end(data);
  });
}).listen(8765, "127.0.0.1", () => console.log("FOODORA local test server ready on port 8765"));
