// The file stores two dense layers in output order. Each neuron gets
// its own scale, followed by a bias and one signed byte per connection.
type Layer = { weights: Float32Array; bias: Float32Array }
export type Network = readonly [Layer, Layer]

export function decode(bytes: ArrayBuffer): Network {
  const v = new DataView(bytes)
  if (bytes.byteLength !== 102740 || v.getUint32(0) !== 0x4b544431) throw new Error('Unknown digit network')
  let offset = 4
  function layer(inputs: number, outputs: number) {
    const bias = new Float32Array(outputs)
    const weights = new Float32Array(inputs * outputs)
    const start = offset + 8 * outputs
    for (let j = 0; j < outputs; j++) {
      const k = j * inputs
      const scale = v.getFloat32(offset + 4 * j, true)
      bias[j] = v.getFloat32(offset + 4 * (outputs + j), true)
      if (!(scale > 0 && scale < 10 && Number.isFinite(bias[j]))) throw new Error('Invalid digit weights')
      for (let i = k; i < k + inputs; i++) weights[i] = v.getInt8(start + i) * scale
    }
    offset = start + weights.length
    return { weights, bias }
  }
  return [layer(784, 128), layer(128, 10)]
}

function affine(input: Float32Array, { weights, bias }: Layer) {
  const out = new Float32Array(bias.length)
  for (let j = 0; j < out.length; j++) {
    let z = bias[j]
    const k = j * input.length
    for (let i = 0; i < input.length; i++) z += weights[k + i] * input[i]
    out[j] = z
  }
  return out
}
export function readDigit(network: Network, pixels: Float32Array) {
  const hidden = affine(pixels, network[0])
  for (let i = 0; i < hidden.length; i++) hidden[i] = 1 / (1 + Math.exp(-hidden[i]))
  const logits = affine(hidden, network[1])
  const top = Math.max(...logits)
  const values = Array.from(logits, (z) => Math.exp(z - top))
  const sum = values.reduce((a, b) => a + b)
  return { pixels, hidden, logits, guess: logits.indexOf(top), scores: values.map((z) => z / sum) }
}

// A visitor can try one ordinary gradient step on a fresh, local copy.
// Both derivatives use the *old* weights, exactly as in backprop.
export function correct(
  network: Network,
  reading: ReturnType<typeof readDigit>,
  label: number,
  rate = 0.095,
): Network {
  const { scores, hidden, pixels } = reading
  const outputError = scores.map((v, i) => v - Number(i === label))
  const hiddenError = Array.from(hidden, (v, i) => {
    let change = 0
    for (let j = 0; j < 10; j++) change += network[1].weights[j * hidden.length + i] * outputError[j]
    return change * v * (1 - v)
  })
  function update({ weights, bias }: Layer, x: Float32Array, derivative: number[]): Layer {
    const next = weights.slice()
    for (let j = 0; j < bias.length; j++) {
      const step = rate * derivative[j],
        k = j * x.length
      for (let i = 0; i < x.length; i++) next[k + i] -= step * x[i]
    }
    return { weights: next, bias: bias.map((b, j) => b - rate * derivative[j]) }
  }
  return [update(network[0], pixels, hiddenError), update(network[1], hidden, outputError)]
}
