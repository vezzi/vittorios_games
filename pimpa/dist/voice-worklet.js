// Convert the hardware clock to 20 ms frames of mono PCM at 16 kHz, including
// non-integral ratios such as 44.1 kHz. Nothing is routed back to the speakers.
class VoiceFrames extends AudioWorkletProcessor {
  constructor() {
    super();
    this.frame = new Int16Array(320);
    this.index = this.sum = this.weight = 0;
  }
  process(inputs) {
    const input = inputs[0][0];
    if (!input) return true;
    const ratio = sampleRate / 16000;
    for (const sample of input) {
      let left = 1;
      while (left > 0) {
        const used = Math.min(left, ratio - this.weight);
        this.sum += sample * used;
        this.weight += used;
        left -= used;
        if (this.weight >= ratio - 1e-8) {
          this.frame[this.index++] = Math.max(-32768, Math.min(32767, Math.round(this.sum / ratio * 32768)));
          this.sum = this.weight = 0;
          if (this.index === 320) {
            this.port.postMessage(this.frame, [this.frame.buffer]);
            this.frame = new Int16Array(320);
            this.index = 0;
          }
        }
      }
    }
    return true;
  }
}
registerProcessor("voice-frames", VoiceFrames);
