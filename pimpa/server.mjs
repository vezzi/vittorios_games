import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { homedir } from "node:os";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";
import { localModel, recognizer } from "./voice/recognition.mjs";

const dist = fileURLToPath(new URL("./dist/", import.meta.url));
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css",
  ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".ttf": "font/ttf", ".mp3": "audio/mpeg" };

// Media players can probe just the first bytes of an MP3 before playing it.
function audioRange(data, range, res) {
  res.setHeader("Accept-Ranges", "bytes");
  const match = /^bytes=(\d*)-(\d*)$/.exec(range);
  if (!match || (!match[1] && !match[2])) return data;
  const size = data.length;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  if (start > end) {
    res.statusCode = 416;
    res.setHeader("Content-Range", "bytes */" + size);
    return Buffer.alloc(0);
  }
  res.statusCode = 206;
  res.setHeader("Content-Range", `bytes ${start}-${end}/${size}`);
  return data.subarray(start, end + 1);
}

async function serve(path, req, res) {
  const file = resolve(dist, path === "/" ? "index.html" : path.slice(1));
  const type = types[extname(file)];
  if (!file.startsWith(resolve(dist) + sep) || !type) throw new Error("Missing");
  let data = await readFile(file);
  if (type === "text/html") {
    data = data.toString().replace("<head>", '<head><meta name="pimpa-voice" content="it-IT">');
  }
  if (type === "audio/mpeg") data = audioRange(data, req.headers.range, res);
  res.setHeader("Content-Type", type);
  res.setHeader("Content-Length", Buffer.byteLength(data));
  res.end(req.method === "HEAD" ? undefined : data);
}

async function body(req, limit) {
  const size = Number(req.headers["content-length"]);
  if (!Number.isInteger(size) || size < 0 || size > limit) throw new RangeError("Size");
  const parts = [];
  for await (const part of req) parts.push(part);
  return Buffer.concat(parts);
}

export function gameServer({ local, voice = recognizer({ local }) }) {
  let recognizing = false;
  const server = createServer(async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("Content-Security-Policy", "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
    const host = "127.0.0.1:" + server.address().port;
    const finish = (code, data = {}) => {
      res.writeHead(code, { "Content-Type": "application/json" });
      res.end(JSON.stringify(data));
    };
    if (req.headers.host !== host) return finish(403);
    const path = req.url.split("?")[0];
    if (["GET", "HEAD"].includes(req.method) && !path.startsWith("/voice/")) {
      try { await serve(path, req, res); } catch { finish(404); }
      return;
    }
    if (req.method !== "POST" || req.headers.origin !== "http://" + host ||
        req.headers["x-gioco"] !== "voce") return finish(403);
    const abort = new AbortController();
    res.on("close", () => abort.abort());
    const signal = AbortSignal.any([abort.signal, AbortSignal.timeout(path === "/voice/listen" ? 6000 : 12000)]);
    try {
      if (path === "/voice/listen") {
        const { "x-phase": phase, "x-engine": engine } = req.headers;
        if (!["roll", "move", "continue", "confirm"].includes(phase) ||
            !["local", "api"].includes(engine) ||
            (engine === "api" && req.headers["x-zdr"] !== "confirmed")) return finish(400);
        const pcm = await body(req, 160000);
        if (pcm.length < 6400 || pcm.length % 2) return finish(400);
        if (recognizing) return finish(429);
        recognizing = true;
        try {
          const result = await voice.recognize(pcm, phase, engine, signal);
          return finish(200, result);
        } finally { recognizing = false; }
      }
      if (path === "/voice/key") {
        const { key } = JSON.parse((await body(req, 1024)).toString());
        if (typeof key !== "string") return finish(400);
        await voice.saveKey(key, signal);
      } else if (path !== "/voice/status") return finish(404);
      finish(200, { local: local.ready, api: voice.hasKey });
    } catch (error) {
      finish(error instanceof RangeError ? 413 : error instanceof SyntaxError ? 400 : 503);
    }
  });
  server.requestTimeout = 15000;
  server.on("close", () => { local.close(); });
  return server;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 8776);
  const local = localModel(join(homedir(), "Library/Caches/GiocoOca/it-0.22-0.3.44"));
  const server = gameServer({ local });
  let stopped = false;
  function shutdown() {
    stopped = true;
    local.close();
    server.close();
    server.closeAllConnections();
  }
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
  server.on("error", error => {
    console.error(error.code === "EADDRINUSE" ? "Porta occupata. Chiudi la partita già aperta o cambia PORT." :
      "Non riesco ad avviare il server locale (" + error.code + ").");
    shutdown();
    process.exitCode = 1;
  });
  try {
    await local.startup;
  } catch {
    console.warn("Modello locale non pronto. Puoi usare il tavolo e le altre modalità vocali.");
  }
  if (!stopped) server.listen(port, "127.0.0.1", () => {
    const url = "http://127.0.0.1:" + server.address().port + "/";
    console.log("Apri " + url + "  •  Premi Ctrl+C qui per terminare.");
    if (process.argv.includes("--open")) spawn("/usr/bin/open", [url], { stdio: "ignore" }).unref();
  });
}
