// Mac integration test. Generates only synthetic speech and never opens a microphone.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, existsSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { localModel, recognizer } from "../voice/recognition.mjs";
import "../dist/microphone.js";
import "../dist/pronunciation.js";

const root = join(homedir(), "Library/Caches/GiocoOca/it-0.22-0.3.44");
assert.ok(existsSync(join(root, "ready")), "Avvia prima Gioca a voce.command per installare Vosk.");
const dir = mkdtempSync(join(tmpdir(), "prova-voce-"));
const local = localModel(root);
const voice = recognizer({ local, envKey: "", request: () => assert.fail("Nessuna chiamata API prevista") });

function decode(path) {
  const pcm = execFileSync("ffmpeg", ["-loglevel", "error", "-i", path, "-ar", "16000", "-ac", "1",
    "-f", "s16le", "-"]);
  return new Int16Array(pcm.buffer, pcm.byteOffset, pcm.length / 2);
}

function speak(phrase) {
  const file = join(dir, "voce.aiff");
  execFileSync("say", ["-v", "Alice", "-o", file, phrase]);
  return decode(file);
}

function clips(pcm, speed = 1) {
  const vad = PimpaMic.segmenter();
  const output = [];
  for (let i = -6400; i < pcm.length / speed + 9600; i += 320) {
    const frame = Int16Array.from({ length: 320 }, (_, j) => pcm[Math.floor((i + j) * speed)] || 0);
    const level = Math.sqrt(frame.reduce((n, x) => n + x*x, 0) / 320) / 32768;
    const samples = vad.push(frame, level);
    if (samples) output.push(samples);
  }
  return output;
}
async function recognize(clip, phase) {
  return (await voice.recognize(Buffer.from(clip.buffer), phase, "local")).action;
}

try {
  await local.startup;
  let cases = 0, scenes = 0;
  for (const [phase, phrases] of Object.entries({
    roll: ["dado", "tira il dado", "lancia il dado"], move: ["vai", "muovi", "vai avanti"],
    continue: ["ancora", "continua"], confirm: ["sì", "no"],
  })) {
    for (const phrase of phrases) {
      const expected = phase === "confirm" ? (phrase === "sì" ? "yes" : "no") : phase;
      const pcm = speak(phrase);
      for (const speed of [1, 1.15]) {
        const parts = clips(pcm, speed);
        assert.equal(parts.length, 1, phrase);
        assert.equal(await recognize(parts[0], phase), expected, phrase + " × " + speed);
        cases++;
      }
    }
  }
  for (const [phrase, expected] of [["aiuto", "repeat"], ["ripeti", "repeat"], ["basta", "stop"]]) {
    const parts = clips(speak(phrase));
    assert.equal(parts.length, 1, phrase);
    for (const phase of ["roll", "move", "continue"]) {
      assert.equal(await recognize(parts[0], phase), expected, phrase + " / " + phase);
      cases++;
    }
  }
  for (const phrase of ["ciao mamma", "non tirare il dado", "non andare", "non muovere la pedina",
    "non voglio giocare", "ho fame", "guarda la macchina", "mi dai una mela", "come stai oggi"]) {
    const parts = clips(speak(phrase));
    assert.ok(parts.length > 0);
    for (const part of parts) {
      for (const phase of ["roll", "move", "continue", "confirm"]) {
        assert.equal(await recognize(part, phase), null, phrase + " / " + phase);
        cases++;
      }
    }
  }
  const profile = PimpaPronunciation.create();
  const pcm = speak("dado");
  const example = speed => PimpaPronunciation.features(clips(pcm, speed)[0]);
  assert.ok(profile.teach("roll", example(1), example(1.05)));
  assert.ok(profile.matches("roll", clips(pcm, 1.03)[0]));
  assert.ok(!profile.matches("roll", clips(speak("vai"))[0]));

  for (let n = 1; n <= 31; n++) {
    const audio = fileURLToPath(new URL("../dist/assets/voce/" + n + ".mp3", import.meta.url));
    for (const clip of clips(decode(audio))) {
      assert.equal(await recognize(clip, "continue"), null, "Casella " + n);
      scenes++;
    }
  }
  console.log("OK · " + cases + " prove sintetiche, pronuncia personale e " + scenes + " frasi in 31 scene.");
} finally {
  local.close();
  rmSync(dir, { recursive: true, force: true });
}
