(() => {
  "use strict";
  // A single, reusable audio element keeps the permission granted by the first
  // click. A newer event always replaces the old line, including its callbacks.
  const lines = {
    "ciao": "Ciao! Giochiamo insieme? Per lanciare, di’ dado!",
    "benvenuto": "Ciao Vittorio! Giochiamo insieme? Di’ dado!",
    "uno": "È uscito un uno!",
    "due": "Guarda, un due!",
    "tre": "Ecco un bel tre!",
    "quattro": "È uscito il quattro!",
    "cinque": "Cinque! Come le dita di una mano!",
    "sei": "Evviva, un sei!",
    "vai": "Per partire, di’ vai!",
    "pronti": "Pronti? Di’ vai!",
    "via": "Adesso di’ vai!",
    "pimpa": "Tocca a Pimpa!",
    "tito": "Adesso tocca a Tito!",
    "colombina": "Tocca a Colombina!",
    "olivia": "È il turno di Olivia!",
    "vittorio": "Vittorio, tocca a te!",
    "dado": "Di’ dado!",
    "lancio": "Facciamo rotolare il dado?",
    "tocca": "Tocca ancora a te!",
    "aiuto": "Proviamo insieme. Di’ dado!",
    "muovi": "Dai, di’ vai vai!",
    "ancora": "Per andare avanti, di’ ancora!",
    "vittoria": "Evviva! Ce l’hai fatta! Batti il cinque!",
    "domanda": "Vuoi continuare a giocare?",
    "chiudo": "Chiudo il microfono. A dopo!",
    "microfono": "Non riesco a sentirti. Giochiamo con i pulsanti!",
    "musica": "Eccomi! Mi senti?",
    "bravissimo": "Sì, ti ho sentito!",
    "ripeti": "Benissimo! Dillo ancora una volta.",
    "imparato": "Ecco fatto! Ho imparato la tua voce.",
    "prova": "Prova a dire ancora!",
    "unoPasso": "Un passo!",
    "duePassi": "Uno, due!",
    "trePassi": "Uno, due, tre!",
    "quattroPassi": "Uno, due, tre, quattro!",
    "cinquePassi": "Uno, due, tre, quattro, cinque!",
    "seiPassi": "Uno, due, tre, quattro, cinque, sei!"
  };
  const faces = ["uno", "due", "tre", "quattro", "cinque", "sei"];
  function prompt(game, { handsFree, welcome, retry, extra, repeat } = {}) {
    if (game.phase === "won") return ["vittoria"];
    if (retry) return [game.phase === "roll" ? "aiuto" : "muovi"];
    if (game.phase === "move") {
      const result = [faces[game.die - 1]];
      if (handsFree) result.push(["vai", "pronti", "via"][game.turns % 3]);
      return result;
    }
    const player = game.players[game.active];
    const who = player.name.trim().toLowerCase() === "vittorio" ? "vittorio" : player.id;
    if (welcome && game.turns === 0) return [who === "vittorio" ? "benvenuto" : "ciao"];
    const result = [extra ? "tocca" : who];
    if (handsFree) result.push(!repeat && game.turns % 3 === 2 ? "lancio" : "dado");
    return result;
  }

  function create({ audio, changed, browser = globalThis }) {
    let current, timer, primed = false;
    function unlock() {
      if (primed || current) return;
      primed = true;
      // Prime the same element on a gesture, even if the die is still rolling.
      audio.src = "assets/voce/guida/dado.mp3";
      audio.muted = true;
      try { audio.play()?.catch(() => {}); } catch {}
      audio.pause();
      audio.muted = false;
    }
    function clear() {
      browser.clearTimeout(timer);
      audio.onended = audio.onerror = audio.onplaying = null;
      audio.pause();
      if (current?.utterance) {
        current.utterance.onend = current.utterance.onerror = null;
        current.utterance = null;
        browser.speechSynthesis.cancel();
        if (current.paused) browser.speechSynthesis.resume();
      }
    }
    function finish(completed) {
      if (!current) return;
      const previous = current;
      clear();
      current = null;
      changed?.();
      previous.resolve(completed);
    }
    function advance(job) {
      if (job !== current) return;
      clear();
      const clip = job.clips.shift();
      job.clip = clip;
      if (!clip) {
        // Allow the last syllable coming back through room echo to die away.
        timer = browser.setTimeout(() => finish(true), 140);
        return;
      }
      job.fallback = false;
      job.paused = false;
      const active = () => current === job && job.clip === clip;
      function next() { if (active()) advance(job); }
      function fallback() {
        if (!active() || job.fallback || job.paused) return;
        clear();
        job.fallback = true;
        const synth = browser.speechSynthesis;
        if (!synth || !browser.SpeechSynthesisUtterance) return next();
        const line = job.utterance = new browser.SpeechSynthesisUtterance(clip.text);
        line.lang = "it-IT";
        const voice = synth.getVoices?.().find(v => v.localService && v.lang.startsWith("it"));
        if (voice) line.voice = voice;
        line.onend = line.onerror = next;
        timer = browser.setTimeout(next, 12000);
        try { synth.speak(line); } catch { next(); }
      }
      job.resume = () => {
        if (!active()) return;
        job.paused = false;
        audio.onended = next;
        audio.onerror = fallback;
        audio.onplaying = () => {
          if (!active() || job.paused || job.fallback) return;
          browser.clearTimeout(timer);
          timer = browser.setTimeout(next, 15000);
        };
        timer = browser.setTimeout(fallback, 2400);
        try { audio.play()?.catch(fallback); } catch { fallback(); }
      };
      audio.src = clip.src;
      job.resume();
    }
    function play(keys, kind = "guide") {
      finish(false);
      const clips = keys.map(key => typeof key === "string"
        ? { src: "assets/voce/guida/" + key + ".mp3", text: lines[key] } : key);
      return new Promise(resolve => {
        const job = current = { clips, kind, resolve };
        changed?.();
        advance(job);
      });
    }
    return {
      unlock, play, stop: () => finish(false),
      get kind() { return current?.kind; },
      get blocking() { return !!current && current.kind !== "story"; },
      pause() {
        if (!["story", "instruction"].includes(current?.kind) || current.paused || !current.clip) return;
        current.paused = true;
        browser.clearTimeout(timer);
        audio.pause();
        if (current.utterance) browser.speechSynthesis.pause();
      },
      resume() {
        if (!current?.paused) return;
        current.paused = false;
        if (current.utterance) {
          browser.speechSynthesis.resume();
          timer = browser.setTimeout(current.utterance.onend, 12000);
        } else current.resume();
      },
    };
  }
  globalThis.PimpaNarrator = { create, prompt, lines, faces };
})();
