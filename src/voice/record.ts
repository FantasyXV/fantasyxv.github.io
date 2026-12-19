// The voice stays in memory. Never feed the microphone back to the speakers.
// Use the device rate for capture, then downsample once the mic is closed.
import { rate } from './pcm'

export const limit = 6
export async function record(
  ctx: AudioContext,
  signal: AbortSignal,
  started: (end: () => void) => void,
  measure: (frame: Float32Array, seconds: number) => void,
) {
  await ctx.audioWorklet.addModule('/media/pinyin/recorder.js')
  if (signal.aborted) return
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1 }, video: false })
  let node: AudioWorkletNode | undefined
  let src: MediaStreamAudioSourceNode | undefined
  const dispose = () => {
    stream.getTracks().forEach((track) => track.stop())
    src?.disconnect()
    node?.port.close()
    node?.disconnect()
  }
  signal.addEventListener('abort', dispose, { once: true })
  let length = 0
  const pcm = new Float32Array(ctx.sampleRate * limit)
  try {
    // The permission prompt may outlive the dialog or even the page.
    if (signal.aborted || document.hidden) return
    src = ctx.createMediaStreamSource(stream)
    node = new AudioWorkletNode(ctx, 'phrase-input', {
      numberOfOutputs: 0,
      channelCount: 1,
      channelCountMode: 'explicit',
    })
    const input = node
    await new Promise<void>((resolve, reject) => {
      function finish() {
        clearTimeout(timeout)
        signal.removeEventListener('abort', finish)
        input.port.onmessage = null
        resolve()
      }
      const fail = () => {
        reject(new Error('The audio stream stopped'))
        finish()
      }
      // Firefox can deliver no frames at all for a silent stream.
      const timeout = window.setTimeout(finish, limit * 1000)
      signal.addEventListener('abort', finish, { once: true })
      stream.getAudioTracks()[0].onended = fail
      input.onprocessorerror = fail
      input.port.onmessage = ({ data }: MessageEvent<Float32Array>) => {
        const step = Math.min(data.length, pcm.length - length)
        pcm.set(data.subarray(0, step), length)
        length += step
        measure(data, length / ctx.sampleRate)
        if (length >= pcm.length) finish()
      }
      src!.connect(input)
      started(finish)
    })
  } finally {
    signal.removeEventListener('abort', dispose)
    dispose()
  }
  if (signal.aborted || !length) return
  const offline = new OfflineAudioContext(1, Math.ceil((length * rate) / ctx.sampleRate), rate)
  const source = offline.createBufferSource()
  const buffer = offline.createBuffer(1, length, ctx.sampleRate)
  buffer.copyToChannel(pcm.subarray(0, length), 0)
  source.buffer = buffer
  source.connect(offline.destination)
  source.start()
  return offline.startRendering()
}
