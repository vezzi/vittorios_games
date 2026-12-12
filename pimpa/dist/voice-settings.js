(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const served = !!document.querySelector('meta[name="pimpa-voice"]');
  function create({ pack, update, play }) {
    const dialog = $("voice-dialog"), meter = $("mic-level"), turnMeter = $("turn-level");
    const choices = [...dialog.querySelectorAll("[data-word]")];
    const profile = PimpaPronunciation.create();
    let engine = "local", selected = "local", word = "roll", device, timer, pending;
    let status = { local: false, api: false }, checking = false, teaching = false, fallback = false;
    const label = () => "«" + pack.phrases[word][0] + "»";
    const hint = text => { $("practice-status").textContent = text; };

    function sync(message) {
      const api = selected === "api";
      const available = selected === engine && status[engine] && !checking;
      $("engine-local").setAttribute("aria-pressed", String(!api));
      $("engine-api").setAttribute("aria-pressed", String(api));
      $("api-options").hidden = !api;
      $("key-label").hidden = status.api;
      $("api-remove").hidden = !status.api;
      $("api-consent").disabled = engine === "api" || checking;
      $("api-key").disabled = checking;
      $("api-enable").hidden = engine === "api";
      $("api-enable").disabled = checking || !$("api-consent").checked;
      $("api-remove").disabled = checking;
      $("engine-status").textContent = message || (checking ? "Verifica in corso…" :
        fallback && !api ? "API non disponibile. Prosegui con Vosk sul Mac." :
        api ? engine === "api" ? "API attiva per questa pagina." : "Attiva l’API per usarla in questa pagina." :
        status.local ? "Vosk · Italiano. La voce resta sul Mac." :
        "Modello assente. Controlla la rete e riapri Gioca a voce.command.");
      $("voice-play").disabled = served && !available;
      $("practice-start").disabled = !available || teaching;
      $("practice-start").textContent = device && !teaching ? "Interrompi" : "Prova microfono";
      $("teach").disabled = !available || (device && !teaching);
      $("teach").textContent = teaching ? "Interrompi" : "Impara la voce";
      $("forget").hidden = !choices.some(button => profile.has(button.dataset.word));
      for (const button of choices) {
        button.setAttribute("aria-pressed", String(button.dataset.word === word));
        button.classList.toggle("learned", profile.has(button.dataset.word));
      }
    }
    function stop() {
      clearTimeout(timer);
      device?.abort();
      device = null;
      teaching = false;
      meter.style.transform = "scaleX(0)";
    }
    function finish(text) {
      stop();
      hint(text);
      sync();
    }
    function useLocal(failed = false) {
      selected = engine = "local";
      fallback = failed;
      $("api-consent").checked = false;
      $("api-key").value = "";
      update();
    }
    function practice(teach) {
      if (device) return finish("Microfono spento.");
      let first;
      teaching = teach;
      hint("Attivo il microfono…");
      timer = setTimeout(() => finish("Microfono spento. Riprova quando vuoi."), 30000);
      device = PimpaMic.open({
        engine, profile, phase: () => word,
        onLevel: level => { meter.style.transform = "scaleX(" + level + ")"; },
        onReady: () => hint(teach ? "Di’ " + label() + " e aspetta un momento." : "Ti ascolto. Di’ " + label() + "."),
        onError: reason => finish(reason === "denied" ? "Consenti il microfono nelle impostazioni del browser." :
          "Microfono o servizio non disponibile. Riapri il gioco e riprova."),
        onBusy: () => hint("Sto ascoltando…"),
        onResult({ action, fallback }) {
          if (fallback) useLocal(true);
          if (action === word) finish("Ho capito " + label() + "! Scegli un’altra parola o inizia a giocare.");
          else hint("Riprova con " + label() + ". Parla vicino al microfono.");
        },
        onSample: teach ? frames => {
          if (frames.length < 7 || frames.length > 100) return hint("Prova con una sola parola, " + label() + ".");
          if (!first) {
            first = frames;
            hint("Bene! Ripeti " + label() + " ancora una volta.");
          } else if (profile.teach(word, first, frames)) {
            finish("Ho imparato " + label() + "! Ora prova il microfono.");
          } else {
            first = null;
            hint("I suoni sono diversi. Ripartiamo con " + label() + ".");
          }
        } : null,
      });
      sync();
    }
    async function configure(key) {
      pending?.abort();
      const session = pending = new AbortController();
      checking = true;
      sync();
      try {
        const result = await PimpaMic.post(key === undefined ? "status" : "key",
          key === undefined ? undefined : JSON.stringify({ key }), {},
          AbortSignal.any([session.signal, AbortSignal.timeout(14000)]));
        if (session !== pending) return;
        status = result;
        if (engine === "api" && !result.api) useLocal(true);
        if (key && selected === "api" && $("api-consent").checked && result.api) engine = "api";
        checking = false;
        sync();
        update();
      } catch {
        if (session !== pending) return;
        checking = false;
        sync(key ? "Verifica la chiave e l’accesso a GPT Transcribe." : "Server non raggiungibile. Riapri Gioca a voce.command.");
      }
    }
    function close() {
      stop();
      pending?.abort();
      pending = null;
      $("api-key").value = "";
      $("api-consent").checked = engine === "api";
      dialog.close();
      update();
    }
    $("voice-close").onclick = close;
    dialog.oncancel = event => { event.preventDefault(); close(); };
    $("voice-play").onclick = () => { close(); play(); };
    $("practice-start").onclick = () => practice(false);
    $("teach").onclick = () => practice(true);
    $("forget").onclick = () => { profile.clear(); finish("Esempi cancellati."); };
    for (const button of choices) button.onclick = () => {
      word = button.dataset.word;
      finish("Prova a dire " + label() + ".");
    };
    $("engine-local").onclick = () => {
      useLocal();
      finish("Prova a dire " + label() + ".");
    };
    $("engine-api").onclick = () => {
      selected = "api";
      finish("Prova a dire " + label() + ".");
    };
    $("api-consent").onchange = () => sync();
    $("api-enable").onclick = () => {
      if (!$("api-consent").checked) return;
      if (status.api) {
        engine = "api";
        sync();
        update();
      } else {
        const value = $("api-key").value.trim();
        $("api-key").value = "";
        if (!value) return sync("Inserisci la chiave API.");
        configure(value);
      }
    };
    $("api-remove").onclick = () => {
      stop();
      useLocal();
      configure("");
    };
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && device) finish("Microfono spento.");
    });
    window.addEventListener("pagehide", stop);
    return {
      get open() { return dialog.open; },
      get note() {
        if (!served) return "Italiano locale";
        if (engine === "api") return "API OpenAI · online";
        return fallback ? "API non disponibile · Sul Mac" : "Italiano · Sul Mac";
      },
      fallback: () => useLocal(true),
      model: served ? options => PimpaMic.open({
        ...options, engine, profile,
        onLevel: level => { turnMeter.style.transform = "scaleX(" + level + ")"; },
      }) : null,
      show(canPlay) {
        selected = engine;
        $("voice-options").hidden = !served;
        $("launcher-guide").hidden = served;
        $("voice-play").hidden = !served && !canPlay;
        hint("Prova a dire " + label() + ".");
        dialog.showModal();
        update();
        if (served) configure();
      },
    };
  }
  globalThis.PimpaVoiceSettings = { create };
})();
