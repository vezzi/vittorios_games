const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
require("../dist/game.js");
require("../dist/narrator.js");
require("../dist/voice.js");
const italian = require("../dist/italian.js");

test("la guida copre ogni pedina, lancio e conteggio, anche nella partita ripresa", () => {
  const { lines, faces, prompt } = PimpaNarrator;
  const dir = path.join(__dirname, "../dist/assets/voce/guida");
  assert.deepEqual(fs.readdirSync(dir).filter(x => x.endsWith(".mp3")).sort(),
    Object.keys(lines).map(x => x + ".mp3").sort());
  for (const [key, text] of Object.entries(lines)) {
    assert.ok(text && fs.statSync(path.join(dir, key + ".mp3")).size > 1000, key);
  }
  const game = PimpaGame.newGame(Object.values(PimpaGame.characters).map(({name}) => ({ id: name.toLowerCase(), name })));
  const handsFree = true;
  assert.deepEqual(prompt(game, { handsFree, welcome: true }), ["ciao"]);
  for (const [active, player] of game.players.entries()) {
    game.active = active;
    assert.deepEqual(prompt(game, { handsFree }), [player.id, "dado"]);
    assert.ok(lines[player.id]);
  }
  game.players[game.active].name = "Vittorio";
  assert.deepEqual(prompt(game, { handsFree, welcome: true }), ["benvenuto"]);
  game.turns = 2;
  assert.deepEqual(prompt(game, { handsFree, repeat: true }), ["vittorio", "dado"]);
  assert.deepEqual(prompt(game, { handsFree, extra: true }), ["tocca", "lancio"]);
  assert.deepEqual(prompt(game, { retry: true }), ["aiuto"]);
  game.phase = "move";
  for (let die = 1; die <= 6; die++) {
    game.die = die;
    const face = faces[die - 1];
    assert.deepEqual(prompt(game), [face]);
    assert.deepEqual(prompt(game, { handsFree, welcome: true }), [face, "via"]);
    assert.ok(lines[face + (die === 1 ? "Passo" : "Passi")]);
  }
  assert.deepEqual(prompt(game, { retry: true }), ["muovi"]);
  game.phase = "won";
  assert.deepEqual(prompt(game), ["vittoria"]);
});

function fixture() {
  let now = 0, voice;
  const timers = new Map(), spoken = [], played = [];
  const audio = {
    play() { if (!this.muted) played.push(this.src); },
    pause() {},
  };
  const browser = {
    performance: { now: () => now },
    setTimeout(fn, ms) {
      const id = Symbol();
      timers.set(id, { fn, at: now + ms });
      return id;
    },
    clearTimeout(id) { timers.delete(id); },
    SpeechSynthesisUtterance: class { constructor(text) { this.text = text; } },
    speechSynthesis: {
      getVoices: () => [{ lang: "it-IT", localService: true }],
      speak(line) { spoken.push(line); }, cancel() {},
    },
  };
  const narrator = PimpaNarrator.create({ audio, browser, changed: () => voice?.audioChanged() });
  const commands = [], statuses = [], sessions = [];
  voice = PimpaVoice.create({
    narrator, browser, getPhase: () => "roll",
    model(mic) { sessions.push(mic); return { abort() { mic.closed = true; } }; },
    onCommand: action => commands.push(action), onStatus: status => statuses.push(status),
  });
  function tick(ms) {
    const until = now + ms;
    while (timers.size) {
      const [id, timer] = [...timers].sort((a, b) => a[1].at - b[1].at)[0];
      if (timer.at > until) break;
      timers.delete(id);
      now = timer.at;
      timer.fn();
    }
    now = until;
  }
  return { narrator, browser, audio, tick, spoken, played, timers, voice, commands, statuses, sessions };
}

test("il nome scelto segue il giocatore, anche al saluto, al replay e dopo una modifica", () => {
  const game = PimpaGame.newGame();
  const { prompt } = PimpaNarrator;
  const player = game.players[1];
  game.active = 1;
  for (const name of ["Papa", "  papà ", "PAPA\u0300"]) {
    player.name = name;
    assert.deepEqual(prompt(game, { handsFree: true, welcome: true }), ["papa", "dado"]);
    assert.deepEqual(prompt(game, { repeat: true }), ["papa"]);
  }
  player.name = "Mamma";
  assert.deepEqual(prompt(game), ["mamma"]);
  player.name = "Pimpa";
  assert.deepEqual(prompt(game), ["pimpa"]);
  player.name = "Ada";
  assert.deepEqual(prompt(game), [{ text: "Ada, tocca a te!", localOnly: true }]);
  assert.deepEqual(prompt(game, { extra: true }), ["tocca"]);
  PimpaGame.editPlayers(game, [{ id: "tito", name: " " }]);
  assert.deepEqual(prompt(game), ["tito"]);
});

test("un nome libero usa solo la voce italiana locale e rispetta la coda e lo stop", async () => {
  const { narrator, browser, audio, tick, spoken, played } = fixture();
  const game = PimpaGame.newGame([{ id: "tito", name: "Ada" }]);
  const lines = PimpaNarrator.prompt(game, { handsFree: true });
  const first = narrator.play(lines);
  assert.equal(spoken[0].text, "Ada, tocca a te!");
  assert.equal(spoken[0].voice.localService, true);
  assert.equal(narrator.blocking, true);
  const stale = spoken[0].onend;
  narrator.stop();
  assert.equal(await first, false);
  const next = narrator.play(lines);
  stale();
  assert.equal(played.length, 0);
  spoken[1].onend();
  assert.match(audio.src, /guida\/dado\.mp3$/);
  audio.onended();
  tick(140);
  assert.equal(await next, true);
  browser.speechSynthesis.getVoices = () => [
    { lang: "it-IT", localService: false }, { lang: "de-DE", localService: true },
  ];
  narrator.play(lines);
  assert.equal(spoken.length, 2);
  assert.match(audio.src, /guida\/turno\.mp3$/);
  assert.ok(played.every(url => !/Ada|tito/.test(url)));
});

test("se la sintesi del nome fallisce, l’invito generico precede il comando", () => {
  const { narrator, spoken, audio, tick } = fixture();
  const game = PimpaGame.newGame([{ id: "tito", name: "Ada" }]);
  for (const cause of ["error", "timeout"]) {
    narrator.play(PimpaNarrator.prompt(game, { handsFree: true }));
    if (cause === "error") spoken.at(-1).onerror();
    else tick(6000);
    assert.match(audio.src, /turno\.mp3$/);
    audio.onended();
    assert.match(audio.src, /dado\.mp3$/);
  }
});

test("una sola voce, senza sovrapposizioni, anche quando si interrompe o manca un MP3", async () => {
  const { narrator, audio, spoken, played, tick, timers } = fixture();
  narrator.unlock();
  assert.equal(played.length, 0);
  const old = narrator.play(["uno", "vai"]);
  const stale = audio.onended;
  const current = narrator.play(["due", "via"]);
  assert.equal(await old, false);
  stale();
  assert.match(audio.src, /due\.mp3$/);
  audio.onended();
  assert.match(audio.src, /via\.mp3$/);
  audio.onerror();
  assert.equal(spoken[0].lang, "it-IT");
  assert.ok(spoken[0].voice.localService);
  assert.equal(spoken[0].text, PimpaNarrator.lines.via);
  spoken[0].onend();
  tick(140);
  assert.equal(await current, true);
  assert.equal(narrator.blocking, false);
  const muted = narrator.play(["ciao"]);
  narrator.stop();
  tick(60000);
  assert.equal(await muted, false);
  assert.equal(timers.size, 0);
  assert.equal(spoken.length, 1);
});

test("la pausa conserva la scena e un lettore bloccato non blocca la partita", async () => {
  const { narrator, audio, tick, spoken, timers } = fixture();
  const scene = narrator.play([{ src: "1.mp3", text: "Eccoci nel bosco!" }], "story");
  assert.equal(narrator.blocking, false);
  narrator.pause();
  audio.onplaying();
  tick(30000);
  assert.equal(narrator.kind, "story");
  assert.equal(spoken.length, 0);
  narrator.resume();
  tick(2400);
  assert.equal(spoken[0].text, "Eccoci nel bosco!");
  tick(12140);
  assert.equal(await scene, true);
  assert.equal(timers.size, 0);
});

test("ascolta solo dopo la guida e il suo eco, poi accetta aiuto, ripeti e basta", () => {
  const { voice, narrator, audio, tick, sessions, commands } = fixture();
  voice.start();
  const [mic] = sessions;
  mic.onReady();
  narrator.play(["dado"]);
  assert.equal(mic.phase(), null);
  mic.onResult({ action: "roll" });
  audio.onended();
  tick(139);
  mic.onResult({ action: "roll" });
  tick(1);
  assert.equal(mic.phase(), "roll");
  for (const text of ["aiuto", "ripeti", "dado", "basta"]) mic.onResult({ action: italian.match(text, mic.phase()) });
  assert.deepEqual(commands, ["repeat", "repeat", "roll"]);
  assert.ok(mic.closed);
  assert.equal(voice.active, false);
  assert.match(audio.src, /chiudo\.mp3$/);
  assert.equal(italian.match("non ripeti", "roll"), null);
  assert.equal(italian.match("rivedi bravo", "continue"), null);
  assert.equal(italian.match("basta", "confirm"), "no");
});

test("una riprova e una scena in pausa non rinnovano la scadenza del microfono", async () => {
  for (const kind of ["retry", "story", "instruction"]) {
    const { voice, narrator, audio, tick, sessions, statuses } = fixture();
    voice.start();
    sessions[0].onReady();
    narrator.play(["ciao"]);
    tick(2000);
    audio.onended();
    tick(140);
    tick(27000);
    narrator.play(["aiuto"], kind);
    if (kind === "retry") audio.onended();
    else narrator.pause();
    tick(2999);
    assert.ok(!sessions[0].closed);
    tick(1);
    assert.ok(sessions[0].closed);
    assert.match(audio.src, /domanda\.mp3$/);
    audio.onended();
    tick(140);
    await Promise.resolve();
    assert.equal(statuses.at(-1), "confirming");
    tick(10000);
    assert.ok(sessions[1].closed);
    assert.equal(voice.active, false);
  }
});

test("il lettore può richiedere un MP3 intero, la sua lunghezza o un intervallo di byte", async () => {
  const { gameServer } = await import("../server.mjs");
  const server = gameServer({ local: { close() {} } });
  server.address = () => ({ port: 8776 });
  const [handler] = server.listeners("request");
  async function fetchClip(range, method = "GET") {
    const req = { method, url: "/assets/voce/guida/ciao.mp3", headers: { host: "127.0.0.1:8776", range } };
    const res = { statusCode: 200, setHeader(k, v) { this[k] = v; }, end(data) { this.data = data; } };
    await handler(req, res);
    return res;
  }
  const whole = await fetchClip();
  const size = whole.data.length;
  assert.equal(whole["Content-Type"], "audio/mpeg");
  assert.equal(whole["Accept-Ranges"], "bytes");
  assert.equal((await fetchClip(undefined, "HEAD"))["Content-Length"], size);
  const probe = await fetchClip("bytes=0-1");
  assert.equal(probe.statusCode, 206);
  assert.equal(probe["Content-Range"], "bytes 0-1/" + size);
  assert.deepEqual(probe.data, whole.data.subarray(0, 2));
  assert.deepEqual((await fetchClip("bytes=2-")).data, whole.data.subarray(2));
  assert.deepEqual((await fetchClip("bytes=-10")).data, whole.data.subarray(-10));
  assert.equal((await fetchClip("bytes=" + size + "-")).statusCode, 416);
});
