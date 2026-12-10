(() => {
  "use strict";
  const language = "it-IT";
  const phrases = Object.freeze({
    roll: ["tira il dado", "lancia il dado"],
    move: ["muovi", "muoviti", "avanza", "vai avanti"],
    continue: ["continua"],
  });
  const idleMs = 30000;
  const replyMs = 10000;
  const question = "Vuoi continuare a giocare?";
  const closing = "Chiudo il microfono.";

  function normalize(transcript) {
    return transcript.toLowerCase().trim().replace(/[\p{P}\s]+$/u, "").replace(/\s+/g, " ");
  }

  function abort(recognition) {
    try {
      recognition.abort();
    } catch {
      // The browser may already have released the microphone.
    }
  }

  function create({ onStatus, onCommand, browser = globalThis }) {
    const Recognition = browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
    const supported = typeof Recognition === "function";
    let mode = "off";
    let recognition = null;
    let local = false;
    let deadline, deadlineTimer, restartTimer;
    let utterance = null, speechTimer;

    async function preferLocal() {
      try {
        if (supported && "processLocally" in Recognition.prototype) {
          const availability = await Recognition.available?.({
            langs: [language],
            processLocally: true,
          });
          local = availability === "available";
        }
      } catch {
        local = false;
      }
      return local;
    }

    function releaseMic() {
      browser.clearTimeout(restartTimer);
      const old = recognition;
      recognition = null;
      if (old) abort(old);
    }

    function stopSpeaking() {
      if (!utterance) return;
      utterance = null;
      browser.clearTimeout(speechTimer);
      browser.speechSynthesis.cancel();
    }

    function speak(text, done) {
      const synth = browser.speechSynthesis;
      if (!synth || !browser.SpeechSynthesisUtterance) {
        done?.();
        return;
      }
      const line = new browser.SpeechSynthesisUtterance(text);
      line.lang = language;
      utterance = line;
      function finish() {
        if (utterance !== line) return;
        utterance = null;
        browser.clearTimeout(speechTimer);
        done?.();
      }
      line.onend = line.onerror = finish;
      // Some engines never signal completion if audio output is unavailable.
      speechTimer = browser.setTimeout(() => {
        stopSpeaking();
        done?.();
      }, 6000);
      try {
        synth.speak(line);
      } catch {
        finish();
      }
    }

    function stop(status) {
      mode = "off";
      browser.clearTimeout(deadlineTimer);
      releaseMic();
      stopSpeaking();
      onStatus(status);
    }

    function closeMic() {
      stop("closing");
      speak(closing, () => onStatus("closed"));
    }

    function armDeadline(ms) {
      browser.clearTimeout(deadlineTimer);
      deadline = browser.performance.now() + ms;
      deadlineTimer = browser.setTimeout(expire, ms);
    }

    function expire() {
      if (mode === "confirming") {
        closeMic();
      } else if (mode === "playing") {
        mode = "asking";
        browser.clearTimeout(deadlineTimer);
        releaseMic();
        onStatus("asking");
        speak(question, () => {
          mode = "confirming";
          armDeadline(replyMs);
          onStatus("confirming");
          listen();
        });
      }
    }

    function handlePhrase(phrase) {
      if (mode === "confirming") {
        if (["sì", "si", "yes"].includes(phrase)) {
          mode = "playing";
          armDeadline(idleMs);
          onStatus("listening");
        } else if (phrase === "no") {
          closeMic();
        }
      } else {
        const action = Object.keys(phrases).find(key => phrases[key].includes(phrase));
        if (action) {
          armDeadline(idleMs);
          onCommand(action);
        }
      }
    }

    function listen() {
      try {
        const mic = new Recognition();
        recognition = mic;
        mic.lang = language;
        mic.continuous = true;
        mic.interimResults = false;
        mic.maxAlternatives = 1;
        if (local) mic.processLocally = true;
        let nextFinal = 0;
        mic.onaudiostart = () => {
          if (mic !== recognition) abort(mic);
          else if (mode === "playing") onStatus("listening");
        };
        mic.onresult = ({ resultIndex, results }) => {
          for (let i = Math.max(resultIndex, nextFinal); i < results.length; i++) {
            if (mic !== recognition) return;
            if (browser.performance.now() >= deadline) {
              expire();
              return;
            }
            if (!results[i].isFinal) continue;
            nextFinal = i + 1;
            handlePhrase(normalize(results[i][0]?.transcript ?? ""));
          }
        };
        mic.onerror = ({ error }) => {
          if (mic !== recognition || error === "no-speech") return;
          const denied = error === "not-allowed" || error === "service-not-allowed";
          stop(denied ? "denied" : "unavailable");
        };
        mic.onend = () => {
          if (mic !== recognition) return;
          recognition = null;
          // Even a continuous recognizer can end during a quiet turn.
          restartTimer = browser.setTimeout(listen, 200);
        };
        mic.start();
      } catch {
        stop("unavailable");
      }
    }

    return {
      supported,
      get active() { return mode !== "off"; },
      preferLocal,
      start() {
        if (!supported || mode !== "off") return;
        stopSpeaking();
        mode = "playing";
        armDeadline(idleMs);
        onStatus("starting");
        listen();
      },
      cancel() {
        if (mode !== "off" || utterance) stop("idle");
      },
    };
  }

  globalThis.PimpaVoice = { create, phrases, question, closing };
})();
