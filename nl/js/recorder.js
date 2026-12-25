/* يسجّل الصوت في خيط مستقل — runs on the audio thread, so no sound is lost while the page is busy. */
class NutqRecorder extends AudioWorkletProcessor {
  constructor() { super(); this.b = new Float32Array(2048); this.n = 0; this.on = true; this.port.onmessage = () => { this.on = false; }; }
  process(input) {
    const x = input[0] && input[0][0]; if (!x) return this.on;
    for (let i = 0; i < x.length; i++) { this.b[this.n++] = x[i]; if (this.n === 2048) { this.port.postMessage(this.b, [this.b.buffer]); this.b = new Float32Array(2048); this.n = 0; } }
    return this.on;
  }
}
registerProcessor('nutq-recorder', NutqRecorder);
