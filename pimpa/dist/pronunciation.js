(() => {
  "use strict";
  // Compare short, isolated words using the shape of the spectrum over time.
  // Two examples must agree. Keep features only in this page, never the sound.
  const windowSize = 400;
  const window = Float32Array.from({ length: windowSize }, (_, i) =>
    0.5 - 0.5 * Math.cos(2 * Math.PI * i / (windowSize - 1)));
  const filters = Array.from({ length: 24 }, (_, i) => {
    const low = 850 * (7000 / 850) ** (i / 24) - 700;
    const high = 850 * (7000 / 850) ** ((i + 1) / 24) - 700;
    const bins = [];
    for (let hz = low; hz < high; hz += 45) bins.push(2 * Math.cos(2 * Math.PI * hz / 16000));
    return bins;
  });
  function features(pcm) {
    const result = [];
    let peak = 0;
    for (const x of pcm) peak = Math.max(peak, Math.abs(x));
    const input = new Float32Array(windowSize);
    for (let offset = 1; offset + windowSize <= pcm.length; offset += 240) {
      let energy = 0;
      for (let i = 0; i < windowSize; i++) {
        const sample = pcm[offset + i];
        energy += sample * sample;
        input[i] = window[i] * (sample - .96 * pcm[offset + i - 1]);
      }
      if (Math.sqrt(energy / windowSize) < Math.max(45, peak * .025)) continue;
      const frame = filters.map(bins => {
        let power = 0;
        for (const coeff of bins) {
          let a = 0, b = 0;
          for (let i = 0; i < input.length; i++) {
            const next = input[i] + coeff * a - b;
            b = a;
            a = next;
          }
          power += a * a + b * b - coeff * a * b;
        }
        return Math.log(1 + power / bins.length);
      });
      const mean = frame.reduce((a, b) => a + b) / frame.length;
      const centered = frame.map(x => x - mean);
      const norm = Math.hypot(...centered) || 1;
      result.push(centered.map(x => x / norm));
    }
    return result;
  }

  // Banded dynamic time warping tolerates changes in speaking speed.
  function distance(left, right) {
    const m = left.length, n = right.length;
    if (Math.min(m, n) < 7 || Math.max(m, n) > Math.min(m, n) * 1.9) return Infinity;
    let last = new Float64Array(n + 1).fill(Infinity);
    last[0] = 0;
    for (let i = 1; i <= m; i++) {
      const row = new Float64Array(n + 1).fill(Infinity);
      for (let j = 1; j <= n; j++) {
        if (Math.abs(i / m - j / n) > .3) continue;
        let cost = 1;
        for (let k = 0; k < filters.length; k++) cost -= left[i-1][k] * right[j-1][k];
        row[j] = Math.min(last[j-1] + 2 * cost, last[j] + cost, row[j-1] + cost);
      }
      last = row;
    }
    return last[n] / (m + n);
  }
  function create() {
    const examples = new Map();
    function score(frames, action) {
      const pair = examples.get(action);
      if (!pair) return Infinity;
      return (distance(pair[0], frames) + distance(pair[1], frames)) / 2;
    }
    function distinct(frames, action, limit) {
      return [...examples.keys()].every(other => action === other || score(frames, other) > limit);
    }
    return {
      has: action => examples.has(action),
      clear: () => examples.clear(),
      teach(action, first, second) {
        const d = distance(first, second);
        if (d > .33 || !distinct(first, action, d + .05) || !distinct(second, action, d + .05)) return false;
        examples.set(action, [first, second, Math.min(.34, Math.max(.18, d * 1.3 + .025))]);
        return true;
      },
      matches(action, pcm) {
        if (!examples.has(action)) return false;
        const frames = features(pcm);
        const d = score(frames, action);
        return d <= examples.get(action)[2] && distinct(frames, action, d + .04);
      },
    };
  }
  globalThis.PimpaPronunciation = { create, features, distance };
})();
