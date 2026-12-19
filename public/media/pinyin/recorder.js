// No output ports. Only this page gets the mono signal, in short batches.
class PhraseInput extends AudioWorkletProcessor {
  constructor() {
    super()
    this.block = new Float32Array(1024)
    this.offset = 0
  }
  process(inputs) {
    const samples = inputs[0]?.[0]
    if (samples) {
      for (const v of samples) {
        this.block[this.offset++] = v
        if (this.offset === this.block.length) {
          this.port.postMessage(this.block)
          this.offset = 0
        }
      }
    }
    return true
  }
}
registerProcessor('phrase-input', PhraseInput)
