(() => {
  "use strict";
  function segmenter() {
    let noise = .002, frames, loud, quiet, overflow;
    const history = [];
    function reset() {
      frames = [];
      loud = quiet = 0;
      overflow = false;
    }
    reset();
    return {
      reset,
      push(frame, level) {
        // If a steady fan is present from the first frame, learn its level
        // instead of treating the entire turn as one endless utterance.
        history.push(level);
        if (history.length > 50) history.shift();
        if (history.length === 50) {
          const low = Math.min(...history);
          if (low > noise && Math.max(...history) < low * 1.8) {
            noise = low;
            reset();
          }
        }
        const threshold = Math.max(.004, noise * (loud ? 1.8 : 2.8));
        if (level > threshold) {
          loud++;
          quiet = 0;
        } else {
          quiet++;
          if (loud < 3) noise = noise * .94 + Math.min(level, .03) * .06;
        }
        if (!overflow) frames.push(frame);
        if (loud < 3) {
          // Keep the first consonant, but discard isolated clicks.
          if (frames.length > 12) frames.shift();
          if (quiet >= 3) loud = 0;
        } else if (frames.length > 230) {
          overflow = true;
          frames = [];
        }
        if (loud && quiet >= 20) {
          const samples = loud >= 5 && !overflow ? new Int16Array(frames.length * 320) : null;
          if (samples) frames.forEach((f, i) => samples.set(f, 320 * i));
          reset();
          return samples;
        }
        return null;
      },
    };
  }

  async function post(name, body, headers = {}, signal) {
    const response = await fetch("/voice/" + name, {
      method: "POST", headers: { "X-Gioco": "voce", ...headers }, body,
      signal: signal || AbortSignal.timeout(14000), redirect: "error", cache: "no-store",
    });
    if (!response.ok) throw new Error("Voice unavailable");
    return response.json();
  }

  function open({ phase, engine, onReady, onResult, onError, onLevel, onBusy, onSample, profile }) {
    const vad = segmenter();
    let stream, context, processor, source, request;
    let closed = false, previous = null;
    function reset() {
      vad.reset();
      request?.abort();
      request = null;
      onLevel?.(0);
    }
    function abort() {
      closed = true;
      reset();
      if (processor) {
        processor.port.onmessage = null;
        processor.disconnect();
      }
      source?.disconnect();
      stream?.getTracks().forEach(track => track.stop());
      context?.close().catch(() => {});
    }
    function fail(error) {
      if (closed) return;
      abort();
      onError(error.name === "NotAllowedError" ? "denied" : "unavailable");
    }
    async function recognize(pcm, expected) {
      if (onSample) {
        onSample(PimpaPronunciation.features(pcm));
        return;
      }
      const current = request = new AbortController();
      const headers = { "Content-Type": "application/octet-stream", "X-Phase": expected, "X-Engine": engine };
      if (engine === "api") headers["X-Zdr"] = "confirmed";
      onBusy?.();
      try {
        const result = await post("listen", pcm, headers,
          AbortSignal.any([current.signal, AbortSignal.timeout(7500)]));
        if (request !== current || closed || phase() !== expected) return;
        if (!result.action && !result.blocked && profile?.matches(expected, pcm)) result.action = expected;
        if (result.fallback) engine = "local";
        onResult(result);
      } catch (error) {
        if (request === current) fail(error);
      } finally {
        if (request === current) request = null;
      }
    }
    function frame({ data }) {
      if (closed) return;
      const expected = phase();
      if (previous !== expected) {
        reset();
        previous = expected;
      }
      if (!expected || request) return;
      let energy = 0;
      for (const value of data) energy += value * value;
      const rms = Math.sqrt(energy / data.length) / 32768;
      onLevel?.(Math.min(1, rms * 14));
      const pcm = vad.push(data, rms);
      if (pcm) recognize(pcm, expected);
    }
    async function start() {
      context = new AudioContext();
      if (!context.audioWorklet || !navigator.mediaDevices?.getUserMedia) throw new Error("Audio unavailable");
      const media = navigator.mediaDevices.getUserMedia({ audio: {
        channelCount: 1, autoGainControl: true, echoCancellation: true, noiseSuppression: true,
      }}).then(value => {
        stream = value;
        if (closed) stream.getTracks().forEach(track => track.stop());
      });
      await Promise.all([media, context.resume(), context.audioWorklet.addModule("voice-worklet.js")]);
      if (closed) return;
      stream.getAudioTracks()[0].addEventListener("ended", () => fail(new Error("Device lost")));
      source = context.createMediaStreamSource(stream);
      processor = new AudioWorkletNode(context, "voice-frames");
      processor.onprocessorerror = () => fail(new Error("Audio processing failed"));
      processor.port.onmessage = frame;
      source.connect(processor).connect(context.destination);
      onReady();
    }
    start().catch(fail);
    return { abort, reset };
  }
  globalThis.PimpaMic = { open, segmenter, post };
})();
