const { test } = require("node:test");
const assert = require("node:assert/strict");
require("../dist/voice.js");

function fixture({ api = "SpeechRecognition", availability, failStart = false, synthesis = true } = {}) {
  const commands = [], statuses = [], recognitions = [], spoken = [], availabilityChecks = [];
  const timers = new Map();
  let now = 0, expected = "roll";

  class Recognition {
    constructor() {
      this.aborts = 0;
      this.results = [];
      recognitions.push(this);
    }
    static async available(options) {
      availabilityChecks.push(options);
      if (availability instanceof Error) throw availability;
      return availability;
    }
    start() {
      if (failStart) throw new Error("microphone unavailable");
    }
    abort() {
      this.aborts++;
      this.onerror({ error: "aborted" });
      this.onend();
    }
    result(transcript, isFinal = true) {
      const result = Object.assign([{ transcript }], { isFinal });
      const resultIndex = this.results.length;
      if (isFinal) this.results.push(result);
      this.onresult({ results: isFinal ? this.results : [...this.results, result], resultIndex });
    }
  }
  Recognition.prototype.processLocally = false;

  const browser = {
    performance: { now: () => now },
    setTimeout(callback, delay) {
      const timer = Symbol();
      timers.set(timer, { callback, deadline: now + delay });
      return timer;
    },
    clearTimeout(timer) { timers.delete(timer); },
  };
  if (api) browser[api] = Recognition;
  if (synthesis) {
    browser.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
    browser.speechSynthesis = {
      speak(line) { spoken.push(line); },
      cancel() { spoken.at(-1)?.onerror(); },
    };
  }
  const voice = PimpaVoice.create({
    browser,
    onStatus: status => statuses.push(status),
    onCommand(action) {
      if (expected === action) commands.push(action);
    },
  });
  return {
    voice, statuses, commands, recognitions, availabilityChecks, timers, spoken,
    expect(action) { expected = action; },
    advance(ms, runTimers = true) {
      const until = now + ms;
      while (runTimers && timers.size) {
        const [id, timer] = [...timers].sort((a, b) => a[1].deadline - b[1].deadline)[0];
        if (timer.deadline > until) break;
        now = Math.max(now, timer.deadline);
        timers.delete(id);
        timer.callback();
      }
      now = until;
    },
  };
}

test("un’attivazione riconosce le frasi italiane su più turni, una volta per risultato finale", () => {
  const { voice, recognitions, statuses, commands, expect } = fixture({ api: "webkitSpeechRecognition" });
  assert.equal(recognitions.length, 0);
  voice.start();
  voice.start();
  assert.equal(recognitions.length, 1);
  const [mic] = recognitions;
  assert.equal(mic.lang, "it-IT");
  assert.equal(mic.continuous, true);
  mic.onaudiostart();
  mic.result("tira il dado", false);
  mic.result("non tirare il dado");
  mic.result("muovi");
  mic.result("  TIRA   il dado!?  ");
  mic.onresult({ resultIndex: 0, results: mic.results });
  mic.result("lancia il dado");
  expect("move");
  for (const phrase of ["muovi", "muoviti", "avanza", "vai avanti"]) mic.result(phrase);
  expect("continue");
  mic.result("continua");
  assert.deepEqual(commands, ["roll", "roll", "move", "move", "move", "move", "continue"]);
  assert.equal(statuses.at(-1), "listening");
  assert.equal(voice.active, true);
});

test("solo una frase di gioco rinnova i 30 secondi e il sì riapre il gioco", () => {
  const { voice, recognitions, commands, spoken, statuses, advance } = fixture();
  voice.start();
  const [first] = recognitions;
  advance(29999);
  first.result("tira il dado");
  advance(29999);
  first.result("avanza");
  advance(29999);
  first.result("parole qualsiasi");
  assert.equal(spoken.length, 0);
  advance(1);
  assert.equal(spoken[0].text, PimpaVoice.question);
  assert.equal(spoken[0].lang, "it-IT");
  assert.equal(first.aborts, 1);
  first.result("sì");
  advance(2000); // The answer window starts when the spoken question finishes.
  spoken[0].onend();
  const reply = recognitions[1];
  reply.result("tira il dado");
  advance(9999);
  reply.result(" SÌ! ");
  assert.equal(statuses.at(-1), "listening");
  reply.result("lancia il dado");
  assert.deepEqual(commands, ["roll", "roll"]);
  advance(29999);
  assert.equal(spoken.length, 1);
  advance(1);
  assert.equal(spoken[1].text, PimpaVoice.question);
});

test("un no o dieci secondi senza sì chiudono il microfono e lo annunciano una volta", () => {
  for (const no of [true, false]) {
    const { voice, recognitions, commands, spoken, statuses, timers, advance } = fixture();
    voice.start();
    advance(30000);
    spoken[0].onend();
    const reply = recognitions[1];
    reply.result("continua");
    reply.result("tira il dado");
    if (no) reply.result("NO.");
    else advance(10000);
    assert.equal(spoken[1].text, PimpaVoice.closing);
    assert.equal(reply.aborts, 1);
    assert.equal(voice.active, false);
    assert.equal(statuses.at(-1), "closing");
    reply.result("sì");
    reply.onend();
    spoken[1].onend();
    assert.equal(statuses.at(-1), "closed");
    advance(60000);
    assert.deepEqual(commands, []);
    assert.equal(recognitions.length, 2);
    assert.equal(spoken.length, 2);
    assert.equal(timers.size, 0);
  }
});

test("i risultati al limite dei 30 e 10 secondi scadono anche con timer in ritardo", () => {
  const { voice, recognitions, commands, spoken, statuses, advance } = fixture();
  voice.start();
  advance(30000, false);
  recognitions[0].result("tira il dado");
  spoken[0].onend();
  advance(10000, false);
  recognitions[1].result("si");
  assert.deepEqual(commands, []);
  assert.equal(statuses.at(-1), "closing");
  assert.equal(voice.active, false);
});

test("le interruzioni naturali del browser non interrompono la modalità né rinnovano i timer", () => {
  const { voice, recognitions, commands, spoken, statuses, advance } = fixture();
  voice.start();
  advance(29000);
  recognitions[0].onerror({ error: "no-speech" });
  recognitions[0].onend();
  advance(500);
  assert.equal(recognitions.length, 2);
  recognitions[0].result("tira il dado");
  advance(500);
  spoken[0].onend();
  recognitions[2].onend();
  advance(9999);
  assert.equal(recognitions.length, 4);
  advance(1);
  assert.equal(voice.active, false);
  assert.equal(statuses.at(-1), "closing");
  assert.deepEqual(commands, []);
});

test("annullare durante ascolto, riavvio, domanda o risposta invalida i callback precedenti", () => {
  for (const phase of ["playing", "restart", "asking", "confirming"]) {
    const { voice, recognitions, commands, spoken, timers, advance } = fixture();
    voice.start();
    if (phase === "restart") recognitions[0].onend();
    if (["asking", "confirming"].includes(phase)) advance(30000);
    if (phase === "confirming") spoken[0].onend();
    voice.cancel();
    assert.equal(timers.size, 0);
    voice.start();
    const newest = recognitions.at(-1);
    for (const stale of recognitions.slice(0, -1)) {
      stale.onaudiostart();
      stale.result("tira il dado");
      stale.onend();
    }
    spoken[0]?.onend();
    advance(1000);
    assert.equal(recognitions.at(-1), newest);
    newest.result("tira il dado");
    assert.deepEqual(commands, ["roll"]);
  }
});

test("la scadenza chiude il microfono anche se la sintesi manca o non termina", () => {
  for (const synthesis of [true, false]) {
    const { voice, statuses, advance } = fixture({ synthesis });
    voice.start();
    advance(30000);
    if (synthesis) advance(6000);
    assert.equal(statuses.at(-1), "confirming");
    advance(10000);
    assert.equal(voice.active, false);
  }
});

test("permesso negato, servizio indisponibile o errore di avvio fermano anche i riavvii", () => {
  for (const error of ["not-allowed", "network", "start"]) {
    const { voice, recognitions, statuses, timers, advance } = fixture({ failStart: error === "start" });
    voice.start();
    if (error !== "start") recognitions[0].onerror({ error });
    recognitions[0].onend();
    assert.equal(voice.active, false);
    assert.equal(statuses.at(-1), error === "not-allowed" ? "denied" : "unavailable");
    advance(30000);
    assert.equal(timers.size, 0);
    assert.equal(recognitions.length, 1);
  }
  const missing = fixture({ api: null });
  missing.voice.start();
  assert.equal(missing.voice.supported, false);
  assert.equal(missing.recognitions.length, 0);
});

test("la verifica dell’italiano locale non attiva il microfono", async () => {
  for (const availability of ["available", "downloadable", new Error("policy")]) {
    const { voice, recognitions, availabilityChecks } = fixture({ availability });
    const local = await voice.preferLocal();
    assert.deepEqual(availabilityChecks, [{ langs: ["it-IT"], processLocally: true }]);
    assert.equal(recognitions.length, 0);
    assert.equal(local, availability === "available");
    voice.start();
    assert.equal(recognitions[0].processLocally, local);
    voice.cancel();
  }
});
