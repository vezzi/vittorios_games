const { test } = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const { EventEmitter } = require("node:events");
const { Readable } = require("node:stream");
const italian = require("../dist/italian.js");
require("../dist/microphone.js");
require("../dist/pronunciation.js");
require("../dist/voice.js");

test("frasi brevi, ripetizioni, pronunce e parole fuori fase", () => {
  for (const [phase, phrases] of Object.entries({
    roll: ["Dado!", "Daaaaado", "Dado, dado", "Pimpa, tira il dado per favore", "tato", "da do", "lancia"],
    move: ["Vai!", "vai vai", "dai, muovi la pedina", "muoviti", "avanti", "Tito, cammina"],
    continue: ["ancora", "ancola", "continua!", "andiamo avanti", "avanti", "continua, continua"],
  })) {
    for (const phrase of phrases) assert.equal(italian.match(phrase, phase), phase, phrase);
  }
  for (const phrase of ["non tirare il dado", "no, dado", "non vai", "dado vai", "ho un dado",
    "ciao mamma", "finito", "non continuare", "[unk] dado", "qualcosa", "sì", "no", ""]) {
    for (const phase of ["roll", "move", "continue"]) assert.equal(italian.match(phrase, phase), null, phrase);
  }
  assert.equal(italian.match("vai", "roll"), null);
  assert.equal(italian.match("ancora", "move"), null);
  assert.equal(italian.match("sì sì!", "confirm"), "yes");
  assert.equal(italian.match("no grazie", "confirm"), "no");
  assert.equal(italian.match("vai", "confirm"), null);
});

test("campionamento a 16 kHz anche con 44,1 e 48 kHz, senza uscita sugli altoparlanti", () => {
  const script = fs.readFileSync(require.resolve("../dist/voice-worklet.js"), "utf8");
  for (const sampleRate of [16000, 44100, 48000]) {
    const frames = [];
    let worklet;
    vm.runInNewContext(script, {
      AudioWorkletProcessor: class { port = { postMessage: value => frames.push(value) }; },
      sampleRate, registerProcessor: (_, Processor) => { worklet = new Processor(); },
    });
    for (let i = 0; i < sampleRate; i += 128) {
      worklet.process([[new Float32Array(Math.min(128, sampleRate - i)).fill(.25)]]);
    }
    assert.equal(frames.length, 50);
    assert.ok(frames.every(frame => frame.length === 320 && frame.every(x => x === 8192)));
  }
});

test("inizio della parola, pause brevi, silenzio, colpi e rumore continuo", () => {
  const vad = PimpaMic.segmenter();
  const clips = [];
  function feed(n, level) {
    for (let i = 0; i < n; i++) {
      const pcm = vad.push(new Int16Array(320).fill(level * 32768), level);
      if (pcm) clips.push(pcm);
    }
  }
  feed(30, 0);
  feed(2, .08);
  feed(40, 0);
  feed(55, .009);
  assert.equal(clips.length, 0);
  feed(6, .05);
  feed(10, .009);
  feed(6, .05);
  feed(19, .009);
  assert.equal(clips.length, 0);
  feed(1, .009);
  assert.equal(clips.length, 1);
  assert.ok(clips[0].length > 42 * 320);
  feed(300, .06);
  feed(25, 0);
  assert.equal(clips.length, 1);
  feed(7, .07);
  vad.reset();
  feed(30, 0);
  assert.equal(clips.length, 1);
});

test("la pronuncia personale richiede due esempi simili e si può cancellare", () => {
  const { create, features } = PimpaPronunciation;
  const profile = create();
  const tone = (hz, volume = 5000) => Int16Array.from({ length: 7200 },
    (_, i) => volume * Math.sin(2 * Math.PI * hz * i / 16000));
  const first = features(tone(320)), second = features(tone(320, 2100));
  assert.equal(profile.teach("roll", first, features(tone(1350))), false);
  assert.equal(profile.teach("roll", [], []), false);
  assert.equal(profile.teach("roll", first, second), true);
  assert.equal(profile.teach("move", first, second), false);
  assert.equal(profile.matches("roll", tone(320, 3500)), true);
  assert.equal(profile.matches("move", tone(320)), false);
  assert.equal(profile.matches("roll", tone(1100)), false);
  profile.clear();
  assert.equal(profile.matches("roll", tone(320)), false);
});

test("il modello funziona senza Web Speech e invalida risultati fuori turno e tardivi", () => {
  const commands = [], mics = [], statuses = [];
  let phase = "roll", stopped = 0, reset = 0;
  const voice = PimpaVoice.create({
    getPhase: () => phase, onCommand: action => commands.push(action), onStatus: s => statuses.push(s),
    model(handlers) {
      mics.push(handlers);
      return { abort() { stopped++; }, reset() { reset++; } };
    },
  });
  assert.equal(voice.supported, true);
  voice.start();
  try {
    mics[0].onReady();
    mics[0].onBusy();
    assert.equal(statuses.at(-1), "processing");
    mics[0].onResult({ action: "move" });
    assert.equal(statuses.at(-1), "retry");
    mics[0].onResult({ action: "roll" });
    phase = null;
    voice.resetPhase();
    mics[0].onResult({ action: "roll" });
    phase = "continue";
    mics[0].onResult({ action: "continue", fallback: true });
    voice.cancel();
    voice.start();
    mics[0].onError("unavailable");
    mics[0].onResult({ action: "continue" });
    assert.ok(voice.active);
    mics[1].onError("denied");
    assert.ok(statuses.includes("fallback"));
    assert.deepEqual(commands, ["roll", "continue"]);
    assert.equal(statuses.at(-1), "denied");
    assert.equal(reset, 1);
    assert.equal(stopped, 2);
  } finally { voice.cancel(); }
});

test("la pagina statica non passa automaticamente al servizio vocale online", async () => {
  const voice = PimpaVoice.create({
    browser: { SpeechRecognition: class {} }, localOnly: true,
    onStatus: () => assert.fail("Unrequested online recognition"),
  });
  assert.equal(await voice.preferLocal(), false);
  assert.equal(voice.supported, false);
  voice.start();
  assert.equal(voice.active, false);
});

test("API facoltativa, italiano e suggerimenti di fase, nessun invio in locale, fallback", async () => {
  const { recognizer } = await import("../voice/recognition.mjs");
  const calls = [];
  let response = { text: "Tira il dado!" };
  const voice = recognizer({
    envKey: "", local: { ready: true, decode: async () => "vai" },
    request: async (url, opts) => {
      calls.push({ url, opts });
      return { ok: !!response, json: async () => response };
    },
  });
  const pcm = Buffer.alloc(16000);
  const signal = new AbortController().signal;
  assert.equal((await voice.recognize(pcm, "move", "local", signal)).action, "move");
  assert.equal(calls.length, 0);
  await voice.saveKey("test".repeat(4), signal);
  assert.equal(voice.hasKey, true);
  const result = await voice.recognize(pcm, "roll", "api", signal);
  assert.deepEqual(result, { action: "roll", blocked: false, fallback: false });
  const { url, opts } = calls[1];
  assert.equal(url, "https://api.openai.com/v1/audio/transcriptions");
  assert.equal(opts.body.get("model"), "gpt-transcribe");
  assert.deepEqual(opts.body.getAll("languages[]"), ["it"]);
  assert.ok(opts.body.getAll("keywords[]").includes("dado"));
  assert.equal(opts.body.get("file").size, 44 + pcm.length);
  response = { text: "non muovere la pedina" };
  assert.deepEqual(await voice.recognize(pcm, "move", "api", signal),
    { action: null, blocked: true, fallback: false });
  response = null;
  assert.deepEqual(await voice.recognize(pcm, "move", "api", signal),
    { action: "move", blocked: false, fallback: true });
  await voice.saveKey("", signal);
  assert.equal(voice.hasKey, false);
});

test("il server rifiuta altre origini, formati arbitrari e API senza conferma", async () => {
  const { gameServer } = await import("../server.mjs");
  const server = gameServer({ local: { ready: true, close() {} },
    voice: { hasKey: true, recognize: async () => ({ action: "roll" }) } });
  // Exercise the HTTP handler without opening a listening socket.
  server.address = () => ({ port: 8776 });
  const [handler] = server.listeners("request");
  const post = async (extra, path = "listen", size = 8000) => {
    const req = Object.assign(Readable.from([Buffer.alloc(size)]), {
      method: "POST", url: "/voice/" + path,
      headers: { origin: "http://127.0.0.1:8776", host: "127.0.0.1:8776", "x-gioco": "voce",
        "x-phase": "roll", "x-engine": "local", "content-length": String(size), ...extra },
    });
    const res = Object.assign(new EventEmitter(), { setHeader() {}, writeHead(code) { this.code = code; },
      end(data) { this.data = JSON.parse(data); } });
    await handler(req, res);
    return res;
  };
  assert.equal((await post({ host: "malformed" })).code, 403);
  assert.equal((await post({ origin: "null" })).code, 403);
  assert.equal((await post({ "x-gioco": "" })).code, 403);
  assert.equal((await post({ "x-phase": "win" })).code, 400);
  assert.equal((await post({ "x-engine": "api" })).code, 400);
  assert.equal((await post({}, "listen", 8111)).code, 400);
  assert.equal((await post({}, "listen", 210000)).code, 413);
  assert.equal((await post({ "x-engine": "api", "x-zdr": "confirmed" })).code, 200);
  assert.equal((await post({})).code, 200);
  assert.deepEqual((await post({}, "status")).data, { local: true, api: true });
});
