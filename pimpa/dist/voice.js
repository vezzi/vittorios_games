(() => {
  "use strict";
  const italian = globalThis.PimpaItalian ?? require("./italian.js");
  const idleMs = 30000;
  const replyMs = 10000;

  function abort(recognition) {
    try {
      recognition.abort();
    } catch {
      // The browser may already have released the microphone.
    }
  }

  function create({ onStatus, onCommand, browser = globalThis, pack = italian,
    model, getPhase = () => undefined, localOnly = false }) {
    const { locale: language, question, closing } = pack;
    const Recognition = browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
    const hasBrowserModel = typeof Recognition === "function";
    let mode = "off";
    let recognition = null;
    let local = false, starting = false;
    let deadline, deadlineTimer, restartTimer;
    let utterance = null, speechTimer;

    async function preferLocal() {
      try {
        if (!model && hasBrowserModel && "processLocally" in Recognition.prototype) {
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
      if (mode === "playing" && starting) {
        stop("unavailable");
      } else if (mode === "confirming") {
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

    function phase() {
      return mode === "confirming" ? "confirm" : getPhase();
    }

    function handle(action) {
      if (mode === "confirming") {
        if (action === "yes") {
          mode = "playing";
          armDeadline(idleMs);
          onStatus("listening");
        } else if (action === "no") closeMic();
      } else if (action && (phase() === undefined || action === phase())) {
        armDeadline(idleMs);
        if (model) onStatus("listening");
        onCommand(action);
      } else if (model && phase()) onStatus("retry");
    }

    function listenModel() {
      const mic = recognition = model({
        phase,
        onReady() {
          if (mic !== recognition) return;
          starting = false;
          if (mode === "playing") {
            armDeadline(idleMs);
            onStatus("listening");
          }
        },
        onBusy() {
          if (mic === recognition && mode === "playing") onStatus("processing");
        },
        onResult({ action, fallback }) {
          if (mic !== recognition) return;
          if (browser.performance.now() >= deadline) return expire();
          if (fallback) onStatus("fallback");
          handle(action);
        },
        onError(status) {
          if (mic === recognition) stop(status);
        },
      });
    }

    function listen() {
      try {
        if (model) return listenModel();
        const mic = new Recognition();
        recognition = mic;
        mic.lang = language;
        mic.continuous = true;
        mic.interimResults = false;
        mic.maxAlternatives = 3;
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
            const best = results[i][0]?.transcript ?? "";
            let action = pack.match(best, phase());
            if (!action && !pack.forbidden(best) && !pack.match(best) && phase() !== "confirm") {
              for (let j = 1; j < results[i].length && !action; j++) {
                action = pack.match(results[i][j].transcript, phase());
              }
            }
            handle(action);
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
      get supported() { return !!model || (hasBrowserModel && (!localOnly || local)); },
      get active() { return mode !== "off"; },
      preferLocal,
      start() {
        if (!this.supported || mode !== "off") return;
        stopSpeaking();
        starting = !!model;
        mode = "playing";
        armDeadline(idleMs);
        onStatus("starting");
        listen();
      },
      resetPhase() {
        recognition?.reset?.();
        if (mode === "playing" && model && !starting) onStatus("listening");
      },
      cancel() {
        if (mode !== "off" || utterance) stop("idle");
      },
    };
  }

  globalThis.PimpaVoice = { create, phrases: italian.phrases, question: italian.question, closing: italian.closing };
})();
