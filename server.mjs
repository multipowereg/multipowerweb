import { createReadStream } from "node:fs";
import { access, readFile, stat } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";

const root = path.resolve(import.meta.dirname);
const heroVideo = process.env.HERO_VIDEO ? path.resolve(process.env.HERO_VIDEO) : path.join(root, "assets", "home-video.mp4");
const port = Number(process.env.PORT || 5174);

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".mp4": "video/mp4",
};

function sendNotFound(res) {
  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Not found");
}

async function streamVideo(req, res) {
  await access(heroVideo);
  const info = await stat(heroVideo);
  const range = req.headers.range;

  if (!range) {
    res.writeHead(200, {
      "Content-Length": info.size,
      "Content-Type": "video/mp4",
      "Accept-Ranges": "bytes",
      "Cache-Control": "no-store",
    });
    createReadStream(heroVideo).pipe(res);
    return;
  }

  const [startText, endText] = range.replace(/bytes=/, "").split("-");
  const start = Number.parseInt(startText, 10);
  const end = endText ? Number.parseInt(endText, 10) : Math.min(start + 8 * 1024 * 1024, info.size - 1);

  res.writeHead(206, {
    "Content-Range": `bytes ${start}-${end}/${info.size}`,
    "Accept-Ranges": "bytes",
    "Content-Length": end - start + 1,
    "Content-Type": "video/mp4",
    "Cache-Control": "no-store",
  });
  createReadStream(heroVideo, { start, end }).pipe(res);
}

createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", `http://127.0.0.1:${port}`);

    if (url.pathname === "/home-video.mp4") {
      await streamVideo(req, res);
      return;
    }

    const rel = decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname).replace(/^\/+/, "");
    const file = path.resolve(root, rel);

    if (!file.startsWith(root)) {
      sendNotFound(res);
      return;
    }

    const data = await readFile(file);
    res.writeHead(200, {
      "Content-Type": types[path.extname(file)] || "application/octet-stream",
      "Cache-Control": "no-store",
    });
    res.end(data);
  } catch (error) {
    sendNotFound(res);
  }
}).listen(port, "127.0.0.1", () => {
  console.log(`Multi Power preview: http://127.0.0.1:${port}/`);
});
