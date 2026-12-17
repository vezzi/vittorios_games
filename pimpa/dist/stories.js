/* The encounter is always staged with the pawn that actually landed here. */
(() => {
  "use strict";
  // Two short beats keep a regular stop as lively as a special square.
  const stops = {
    1: ["Eccoci nel bosco!", "Che bello, il viaggio è cominciato!"],
    3: ["Senti questo fruscio?", "È un riccio tra le foglie!"],
    6: ["Oh, che profumino!", "Qui sa tutto di caramelle!"],
    8: ["Piano, piano…", "C’è un ghiro che dorme!"],
    10: ["Che solletico al naso!", "È una piuma piccolissima!"],
    13: ["Che eco nella caverna!", "Ciao, ciao, ciao!"],
    15: ["Chi ha fatto queste orme?", "Dev’essere un gigante!"],
    17: ["Un soffio di vento!", "Tieniti stretto il cappello!"],
    19: ["Oh, una stellina!", "Si è posata sulla tua spalla!"],
    21: ["Toc toc! Chi bussa?", "Siamo quasi al castello!"],
    23: ["Quanti gradini!", "Facciamo una piccola pausa."],
    24: ["Senti come trema la terra?", "Il drago sta russando!"],
    26: ["Che salto!", "Il drago è rimasto indietro!"],
    28: ["Manca poco!", "La maga ci aspetta dietro l’angolo!"],
  };
  const encounters = {
    2: "Cucù! Nasconditi dal vampiro.",
    4: "Il corvo Nicola ti passa il dado.",
    5: "Ecco le caramelle!",
    7: "Il pipistrello ti prende in volo.",
    9: "Ops! La zucca ti ha fatto cadere.",
    11: "La ragnatela ti trattiene qui.",
    12: "Eccoti nella caverna!",
    14: "Il fantasma ti invita al castello.",
    16: "Oh, no… L’orco ti riporta nella caverna.",
    18: "La maga fa apparire un dado per te.",
    20: "Uffa… Peppino ti riporta alla ragnatela.",
    22: "Il portone del castello è aperto!",
    25: "Arriva il drago! Prendi il dado per scappare.",
    27: "La zucca ride e ti fa volare!",
    29: "Ops… La caramella della strega fa volare all’indietro.",
    30: "Sali sulla nave del pirata.",
    31: "La maga ti accoglie. Hai vinto!",
  };
  const walkers = [16, 20];
  function storyFor(cell) {
    const { n, effect } = cell;
    const story = {
      title: PimpaBoard.art[n] ? cell.name : "Una sosta nel bosco",
      line: encounters[n] || stops[n]?.[0] || "Una piccola sosta sul sentiero.",
      cue: stops[n]?.[1] || "Qui aspetti il prossimo turno.",
      button: "Continua",
      symbol: "footprint",
    };
    if (typeof effect === "number" && effect < n) {
      Object.assign(story, {
        cue: `Torna ${walkers.includes(n) ? "indietro " : ""}alla casella ${effect}. Coraggio!`,
        button: effect === 11 ? "Torna all’11" : `Torna al ${effect}`,
        symbol: "back",
      });
    } else if (typeof effect === "number") {
      const finish = effect === PimpaGame.finish;
      Object.assign(story, {
        cue: finish ? "Vola fino all’arrivo!" : `Vai alla casella ${effect}.`,
        button: finish ? "Vola all’arrivo" : `Vola al ${effect}`,
        symbol: "trail",
      });
    } else if (effect === "skip") {
      Object.assign(story, {
        cue: "Riposa per un turno.",
        button: "Mi riposo",
        symbol: "skip",
      });
    } else if (effect === "again") {
      Object.assign(story, {
        cue: "Tira ancora il dado!",
        button: "Al dado",
        symbol: "die",
      });
    } else if (n === PimpaGame.finish) {
      Object.assign(story, {
        cue: "È il momento della festa!",
        button: "Festeggiamo!",
        symbol: "win",
      });
    }
    return story;
  }

  // A recurring movement belongs to a particular actor or prop, in its own local space.
  const motions = {
    nod: ["none", "rotate(-9deg)", "rotate(7deg)", "none"],
    receive: ["none", "none", "translate(-5%,-5%) rotate(-5deg)", "none"],
    walk: [
      "none",
      "translate(-8%,-6%)",
      "translate(-16%,0)",
      "translate(-24%,-6%)",
      "translate(-32%,0)",
    ],
    guide: [
      "none",
      "translate(15%,-3%)",
      "translate(30%,0)",
      "translate(43%,-3%)",
      "translate(55%,0)",
    ],
    // Hesitate, take two reluctant steps, then straighten up for the next turn.
    shuffle: [
      "none",
      "translateX(6%) rotate(6deg)",
      "translateY(4%) rotate(-10deg)",
      "translateY(4%) rotate(-10deg)",
      "translate(-8%,-2%) rotate(-7deg)",
      "translate(-16%,2%) rotate(-9deg)",
      "translate(-24%,-2%) rotate(-5deg)",
      "translate(-32%,0) rotate(-2deg)",
    ],
    dismay: [
      "none",
      "none",
      "translate(-5%,-5%) rotate(-5deg)",
      "none",
      "translateY(4%) rotate(-11deg)",
      "translateY(4%) rotate(-11deg)",
      "rotate(-3deg)",
    ],
    sign: [
      "translate(50%,-145%) rotate(10deg)",
      "translate(30%,0) rotate(-7deg)",
      "translate(21%,-6%) rotate(4deg)",
      "translate(-3%,0) rotate(-4deg)",
      "rotate(-2deg)",
    ],
    fly: [
      "none",
      "translate(40%,-15%) rotate(-8deg)",
      "translate(68%,0)",
      "translate(75%,-24%)",
    ],
    lift: [
      "none",
      "none",
      "translate(-6%,0)",
      "translate(-8%,-23%) rotate(5deg)",
    ],
    jump: [
      "none",
      "translateY(-17%) rotate(-4deg)",
      "none",
      "translateY(-9%)",
      "none",
    ],
    stumble: [
      "none",
      "translate(-35%,-4%)",
      "translate(-54%,-12%) rotate(-16deg)",
      "translate(-65%,5%) rotate(-9deg)",
    ],
    sway: ["none", "rotate(-7deg)", "rotate(8deg)", "none"],
    hide: [
      "none",
      "translate(-5%,0)",
      "translate(0,15%) rotate(6deg)",
      "translate(0,20%) rotate(5deg)",
    ],
    climb: [
      "none",
      "translate(-56%,-8%)",
      "translate(-122%,-39%)",
      "translate(-170%,-15%)",
    ],
    net: [
      "none",
      "scale(.9)",
      "translateX(107%) rotate(12deg)",
      "translateX(126%) scale(1.04)",
    ],
    give: [
      "scale(.65)",
      "scale(.9)",
      "translate(80%,-27%) rotate(-12deg)",
      "translate(182%,22%) rotate(12deg)",
    ],
    toss: [
      "scale(.6)",
      "translate(36%,-40%) rotate(80deg)",
      "translate(110%,-62%) rotate(210deg)",
      "translate(180%,25%) rotate(360deg)",
    ],
    appear: ["scale(0)", "scale(0)", "scale(1.1)", "scale(1)"],
    flutter: [
      "none",
      "translate(20%,-12%) rotate(-5deg)",
      "translate(42%,-3%)",
      "translate(56%,-12%)",
    ],
    scurry: [
      "none",
      "translateX(9%) rotate(-9deg)",
      "translateX(18%) rotate(8deg)",
      "translateX(26%) rotate(-6deg)",
    ],
  };
  // [encounter actor, player's reaction, optional prop, prop movement]
  const scenes = {
    2: ["nod", "hide", "bush", "appear"],
    4: ["nod", "receive", "dice", "toss"],
    5: ["jump", "receive"],
    7: ["fly", "lift"],
    9: ["sway", "stumble"],
    11: ["net", "hide"],
    12: ["nod", "walk"],
    14: ["flutter", "receive", "key", "give"],
    16: ["guide", "shuffle"],
    18: ["nod", "receive", "dice", "toss"],
    20: ["scurry", "shuffle"],
    22: ["nod", "walk"],
    25: ["flutter", "jump", "dice", "toss"],
    27: ["fly", "lift"],
    29: ["nod", "dismay", "caramella", "give"],
    30: ["sway", "climb"],
    31: ["nod", "jump", "star", "give"],
  };
  const props = {
    dice: '<rect x="6" y="6" width="52" height="52" rx="12" fill="#db5847" stroke="#713b42" stroke-width="3"/><g fill="#fff6ce"><circle cx="19" cy="20" r="5"/><circle cx="32" cy="32" r="5"/><circle cx="45" cy="44" r="5"/></g>',
    key: '<g fill="#ffd965" stroke="#845731" stroke-width="3"><path d="m27 32 22-20 5 5-5 5 4 4-6 6-4-4-12 10z"/><circle cx="24" cy="40" r="12"/></g><circle cx="24" cy="40" r="5" fill="#ac7438"/>',
    star: '<path d="m32 3 9 18 20 4-15 15 2 21-16-10-18 9 3-21L3 24l21-3z" fill="#ffdb66" stroke="#ac7236" stroke-width="3"/>',
    bush: '<path d="M3 59Q-3 44 10 42Q4 22 21 24Q20 4 34 9Q47 5 45 24Q65 17 58 37Q68 45 60 58Z" fill="#429073" stroke="#275f53" stroke-width="2"/><path d="M15 52q3-10 10-13m5 15q5-15 17-20" fill="none" stroke="#8bc492" stroke-width="3"/>',
  };
  const propSvg = (key) =>
    `<svg aria-hidden="true" viewBox="0 0 64 64">${props[key]}</svg>`;
  const byId = (id) => document.getElementById(id);
  function illustration(parent, src) {
    const img = document.createElement("img");
    img.alt = "";
    img.src = src;
    img.draggable = false;
    parent.replaceChildren(img);
  }
  async function show({
    cell,
    player,
    anchor,
    icon,
    soundEnabled, toggleSound, narrator, handsFree, teachContinue,
  }) {
    const dialog = byId("arrival");
    const { n, effect } = cell;
    const story = storyFor(cell);
    const stage = byId("story-stage");
    const actor = byId("story-actor"),
      hero = byId("story-pawn"),
      prop = byId("story-prop");
    const cueIcon = byId("story-symbol");
    const pause = byId("story-pause"),
      speaker = byId("story-sound"),
      replay = byId("story-replay");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    stage.dataset.cell = n;
    const backward = story.symbol === "back";
    dialog.classList.toggle("backward", backward);
    let sign;
    if (backward) {
      sign = document.createElement("span");
      sign.className = "story-back-sign";
      sign.innerHTML = icon("back");
      sign.append(document.createTextNode(effect));
      stage.append(sign);
    }
    byId("story-number").textContent = n;
    byId("story-player").textContent = player.name;
    byId("story-title").textContent = story.title;
    byId("story-line").textContent = story.line;
    byId("story-cue").textContent = story.cue;
    byId("story-next").innerHTML = icon(story.symbol);
    byId("story-next").append(document.createTextNode(story.button));
    cueIcon.replaceChildren();
    if (typeof effect === "number") {
      const number = document.createElement("b");
      number.textContent = effect;
      cueIcon.append(number);
      illustration(
        byId("story-place"),
        PimpaBoard.image(PimpaBoard.art[effect]),
      );
    } else {
      cueIcon.innerHTML = icon(story.symbol);
      byId("story-place").replaceChildren();
    }
    const art = PimpaBoard.art[n];
    actor.hidden = !art;
    if (art) illustration(actor, PimpaBoard.image(art));
    illustration(hero, `assets/characters/${player.id}.png`);
    hero.classList.toggle("solo", !art);
    const [act, reaction, item, propMotion] = scenes[n] || [null, "jump"];
    prop.hidden = !item;
    prop.dataset.prop = item || "";
    if (item === "caramella") illustration(prop, PimpaBoard.image(item));
    else if (item) prop.innerHTML = propSvg(item);
    dialog.showModal();
    const rect = dialog.getBoundingClientRect();
    dialog.style.setProperty(
      "--from-x",
      anchor.x - rect.left - rect.width / 2 + "px",
    );
    dialog.style.setProperty(
      "--from-y",
      anchor.y - rect.top - rect.height / 2 + "px",
    );
    if (!reduced)
      dialog.animate(
        [
          {
            transform: "translate(var(--from-x), var(--from-y)) scale(.12)",
            opacity: 0.2,
          },
          { transform: "translate(0,0) scale(1)", opacity: 1 },
        ],
        { duration: 370, easing: "cubic-bezier(.17,.76,.25,1)" },
      );

    let animations = [],
      timer,
      deadline,
      remaining,
      paused = false;
    // A paused page keeps its place while a child looks elsewhere.
    let manuallyPaused = false;
    let version = 0, telling = false;
    function syncSound() {
      speaker.innerHTML = icon(soundEnabled() ? "sound" : "muted");
      speaker.setAttribute("aria-pressed", String(soundEnabled()));
      speaker.setAttribute(
        "aria-label",
        soundEnabled() ? "Disattiva la voce" : "Attiva la voce",
      );
    }
    async function tell(run) {
      telling = true;
      const complete = await narrator.play([{
        src: `assets/voce/${n}.mp3?v=20261217-1`, text: story.line + " " + story.cue,
      }], "story");
      if (run !== version || !dialog.open) return;
      if (complete && handsFree() && teachContinue()) await narrator.play(["ancora"], "instruction");
      if (run !== version || !dialog.open) return;
      telling = false;
      remaining = handsFree() ? 2600 : 850;
      setTimer();
    }
    function setTimer() {
      clearTimeout(timer);
      if (paused || telling) return;
      deadline = performance.now() + remaining;
      timer = setTimeout(() => dialog.close(), remaining);
    }
    function setPaused(value) {
      if (value === paused) return;
      paused = value;
      if (paused) {
        if (!telling) remaining = Math.max(100, deadline - performance.now());
        clearTimeout(timer);
        animations.forEach((a) => a.pause());
        narrator.pause();
      } else {
        animations.forEach((a) => a.play());
        narrator.resume();
        setTimer();
      }
      pause.innerHTML = icon(paused ? "play" : "skip");
      pause.append(document.createTextNode(paused ? "Riprendi" : "Pausa"));
    }
    function animate(node, motion, duration = 1900, delay = 220) {
      if (!motion) return;
      const frames = motions[motion].map((transform) => ({ transform }));
      const animation = node.animate(reduced ? [frames.at(-1)] : frames, {
        duration: reduced ? 0 : duration,
        delay: reduced ? 0 : delay,
        easing: "ease-in-out",
        fill: "both",
      });
      animations.push(animation);
    }
    function start() {
      clearTimeout(timer);
      animations.forEach((a) => a.cancel());
      animations = [];
      paused = false;
      manuallyPaused = false;
      pause.innerHTML = icon("skip") + "Pausa";
      animate(actor, act);
      animate(hero, reaction, backward ? 3600 : 1900);
      animate(prop, propMotion);
      if (sign) animate(sign, "sign", 1400, 1650);
      version++;
      telling = false;
      narrator.stop();
      remaining = cell.effect || n === PimpaGame.finish ? 5100 : 3500;
      if (soundEnabled()) tell(version);
      else setTimer();
      if (document.hidden) setPaused(true);
    }
    const onVisibility = () => setPaused(document.hidden || manuallyPaused);
    const closed = new Promise((resolve) =>
      dialog.addEventListener("close", resolve, { once: true }),
    );
    replay.onclick = start;
    pause.onclick = () => {
      manuallyPaused = !paused;
      setPaused(manuallyPaused);
    };
    speaker.onclick = () => {
      toggleSound();
      syncSound();
      start();
    };
    byId("story-next").onclick = () => dialog.close();
    document.addEventListener("visibilitychange", onVisibility);
    syncSound();
    start();
    await closed;
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", onVisibility);
    version++;
    if (["story", "instruction"].includes(narrator.kind)) narrator.stop();
    animations.forEach((a) => a.cancel());
    sign?.remove();
  }
  globalThis.PimpaStories = {
    show,
    storyFor,
    travelsOnFoot: (n) => walkers.includes(n),
  };
})();
