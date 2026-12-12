import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import italian from "../dist/italian.js";

// A modest pitch/speed reduction helps high, quick voices on isolated words.
// Leave longer utterances intact. The original clip is never written to disk.
function slowShortClip(pcm) {
  if (pcm.length > 64000) return pcm;
  const samples = new Int16Array(pcm.buffer, pcm.byteOffset, pcm.length / 2);
  const output = new Int16Array(Math.floor(samples.length / .85));
  for (let i = 0; i < output.length; i++) {
    const x = i * .85, start = Math.floor(x), next = Math.min(start + 1, samples.length - 1);
    output[i] = samples[start] + (samples[next] - samples[start]) * (x - start);
  }
  return Buffer.from(output.buffer);
}

export function localModel(root, language = italian) {
  const file = fileURLToPath(new URL("local.py", import.meta.url));
  const child = spawn("python3", ["-I", "-B", file, root], {
    stdio: ["pipe", "pipe", "inherit"], env: { PATH: process.env.PATH, HOME: process.env.HOME },
  });
  let waiting, ready = false;
  function close() {
    ready = false;
    waiting?.reject(new Error("Model unavailable"));
    waiting = null;
    child.kill();
  }
  child.on("error", close).on("exit", close);
  child.stdin.on("error", close);
  function request(data, ms) {
    if (waiting) throw new Error("Busy");
    const timer = setTimeout(close, ms);
    return new Promise((resolve, reject) => {
      waiting = { resolve, reject };
      child.stdin.write(JSON.stringify(data) + "\n");
    }).finally(() => clearTimeout(timer));
  }
  createInterface({ input: child.stdout }).on("line", line => {
    try { waiting?.resolve(JSON.parse(line)); } catch { close(); }
    waiting = null;
  });
  const startup = request({ game: language.grammar }, 600000).then(result => { ready = result.ready; });
  return {
    startup, close, get ready() { return ready; },
    async decode(pcm) {
      if (!ready) throw new Error("Model unavailable");
      return (await request({ pcm: slowShortClip(pcm).toString("base64"), grammar: "game" }, 3500)).text;
    },
  };
}

function wave(pcm) {
  const header = Buffer.alloc(44);
  header.write("RIFF");
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write("WAVEfmt ", 8);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(16000, 24);
  header.writeUInt32LE(32000, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcm.length, 40);
  return new Blob([header, pcm], { type: "audio/wav" });
}

export function recognizer({ local, language = italian, request = fetch, envKey = process.env.OPENAI_API_KEY }) {
  let key = envKey;
  async function api(path, body, signal, credential = key) {
    if (!credential) throw new Error("Missing key");
    const headers = { Authorization: "Bearer " + credential };
    if (typeof body === "string") headers["Content-Type"] = "application/json";
    const response = await request("https://api.openai.com/v1/" + path, {
      method: body ? "POST" : "GET", headers, body, signal, redirect: "error",
    });
    if (!response.ok) throw new Error("OpenAI unavailable");
    return response.json();
  }
  async function saveKey(value, signal) {
    if (!value) { key = null; return; }
    if (!/^\S{12,512}$/.test(value)) throw new Error("Invalid key");
    await api("models/gpt-transcribe", undefined, signal, value);
    key = value;
  }
  async function transcribe(pcm, phase, signal) {
    const form = new FormData();
    form.set("file", wave(pcm), "voce.wav");
    form.set("model", "gpt-transcribe");
    form.set("prompt", language.description);
    form.set("languages[]", language.code);
    const hints = phase === "confirm" ? ["yes", "no"] : [phase];
    for (const action of hints) {
      for (const term of language.phrases[action].slice(0, 5)) form.append("keywords[]", term);
    }
    return (await api("audio/transcriptions", form, AbortSignal.any([signal, AbortSignal.timeout(4200)]))).text;
  }
  async function recognize(pcm, phase, engine, signal) {
    let text, fallback = false;
    if (engine === "api") {
      try {
        text = await transcribe(pcm, phase, signal);
        if (typeof text !== "string") throw new Error("Missing transcript");
      } catch (error) {
        if (!local.ready || signal.aborted) throw error;
        fallback = true;
      }
    }
    if (text === undefined) text = await local.decode(pcm);
    const action = language.match(text, phase);
    // Never return a transcript, even to the page. A different command or a
    // negation must not be reinterpreted by the personal pronunciation model.
    return { action, fallback, blocked: !action && (language.forbidden(text) || !!language.match(text)) };
  }
  return { recognize, saveKey, get hasKey() { return !!key; } };
}
