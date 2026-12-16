(() => {
  "use strict";
  // A language pack supplies the recognizer vocabulary, intent rules and spoken prompts.
  // Game actions and the audio pipeline stay independent of the language.
  const phrases = {
    roll: ["dado", "tira", "lancia", "tira il dado", "lancia il dado", "tira dado", "lancia dado",
      "il dado", "lancio", "tiro", "tiro io", "lancio io", "voglio tirare il dado", "posso tirare il dado", "facciamo un lancio", "tira i dadi", "lancia i dadi",
      "tira ancora", "tira ancora il dado", "fai rotolare il dado", "tira tu", "dadi", "dado mio",
      "tiro il dado", "lancio il dado", "tato", "daddo", "da do", "tila", "tiralo"],
    move: ["vai", "muovi", "muoviti", "avanza", "vai avanti", "avanti", "cammina", "salta",
      "via", "parti", "facciamo un salto", "muovo io", "sposta", "vai tu", "muovi la pedina", "sposta la pedina", "fai i passi",
      "andiamo", "vai vai", "movi", "muovi ti", "muovi avanti", "movi ti", "vanti", "vai lì"],
    continue: ["ancora", "continua", "prosegui", "andiamo avanti", "fatto", "ok",
      "un altro", "altra", "avanti", "continuiamo", "ancola", "an cora", "vai avanti"],
    repeat: ["ripeti", "aiuto", "come si fa", "cosa devo dire", "ripetilo", "rivedi"],
    stop: ["basta", "stop", "spegni", "spegni il microfono", "chiudi il microfono"],
    yes: ["sì", "si", "yes", "certo", "sì sì", "sì dai", "sì voglio giocare"],
    no: ["no", "basta", "stop", "no no", "chiudi", "no grazie"],
  };
  const names = ["pimpa", "tito", "olivia", "colombina"];
  const fillers = ["dai", "ora", "adesso", "per favore", "brava", "bravo", ...names];
  const veto = /\b(no|non|mai|ferma|fermo|aspetta|stop|basta|senza|niente|aspettiamo|blocca)\b/u;
  const grammar = [...new Set([...Object.values(phrases).flat(), ...fillers,
    // A constrained decoder also needs alternatives for speech outside the game.
    "ciao mamma", "papà", "ciao", "come stai oggi", "mi dai una mela", "ho fame", "ho sete",
    "guarda la macchina", "dove sei", "mi piace", "cosa fai", "voglio acqua", "vedo", "stai bene",
    "che bello", "bravissimo", "buongiorno", "ciao ciao", "lascia stare", "voglio dormire",
    // Let Vosk identify the narrator's words instead of fitting the echo to a command.
    "chi ha fatto queste orme", "un gigante", "deve essere un gigante",
    "toc toc", "chi bussa", "siamo quasi al castello",
    "questo", "quello", "quando", "perché", "mentre", "casa", "grazie", "fermati", "attenzione", "finito",
    "non", "niente", "senza", "aspetta", "fermo", "ferma", "mai", "non tirare", "non muovere",
    "non voglio", "non andare", "non continuare", "[unk]"])];
  function normalize(value) {
    return value.toLocaleLowerCase("it").normalize("NFD").replace(/\p{M}/gu, "")
      .replace(/(.)\1{2,}/gu, "$1").replace(/[^a-z]+/gu, " ").trim();
  }
  const normalized = Object.fromEntries(Object.entries(phrases).map(([action, lines]) =>
    [action, new Set(lines.map(normalize))]));
  const prefix = new RegExp(`^(?:(?:${fillers.join("|")}) )+`);
  const suffix = new RegExp(`(?: (?:${fillers.join("|")}))+$`);
  function match(text, phase) {
    if (!text || text.includes("[unk]")) return null;
    const line = normalize(text);
    const stripped = line.replace(prefix, "").replace(suffix, "");
    const short = stripped.replace(/^(.+?)(?: \1)+$/, "$1");
    const options = phase === "confirm" ? ["no", "yes"] : phase ? [phase] : ["roll", "move", "continue"];
    if (phase !== "confirm") {
      if (normalized.stop.has(line)) return "stop";
      if (normalized.repeat.has(line)) return "repeat";
      if (veto.test(line)) return null;
    }
    for (const action of options) {
      if (normalized[action]?.has(line) || normalized[action]?.has(short)) return action;
    }
    return null;
  }
  const pack = {
    locale: "it-IT", code: "it", phrases, grammar, match,
    forbidden: text => veto.test(normalize(text)),
    question: "Vuoi continuare a giocare?", closing: "Chiudo il microfono.",
    description: "Breve comando in italiano in un gioco da tavolo. Trascrivi solo ciò che senti.",
  };
  globalThis.PimpaItalian = pack;
  if (typeof module !== "undefined") module.exports = pack;
})();
