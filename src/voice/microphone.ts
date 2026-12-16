import { pitchFrame, type Reading } from './pitch'

export const seconds = 3

// Only called from the mic button. The analyser has no output connection.
// The drawing only receives pitch estimates, never audio samples.
export async function listen(
  signal: AbortSignal,
  ready: () => void,
  tick: (p: Reading) => void,
): Promise<Reading[]> {
  const context = new AudioContext()
  let stream: MediaStream | undefined
  const close = () => {
    stream?.getTracks().forEach((track) => track.stop())
    if (context.state !== 'closed') void context.close()
  }
  signal.addEventListener('abort', close, { once: true })
  try {
    await context.resume()
    if (signal.aborted) return []
    stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false })
    // The permission dialog can outlive a cancellation or a page change.
    if (signal.aborted || document.hidden) return []
    if (context.state !== 'running') await context.resume()
    if (signal.aborted) return []
    const analyser = context.createAnalyser()
    analyser.fftSize = 2 ** Math.ceil(Math.log2(context.sampleRate * 0.04))
    const data = new Float32Array(analyser.fftSize)
    const source = context.createMediaStreamSource(stream)
    source.connect(analyser)
    const points: Reading[] = []
    ready()
    await new Promise<void>((resolve, reject) => {
      const start = performance.now()
      const timer = window.setTimeout(finish, seconds * 1000)
      const interval = window.setInterval(() => {
        try {
          analyser.getFloatTimeDomainData(data)
          const p = { ms: performance.now() - start, hz: pitchFrame(data, context.sampleRate) }
          points.push(p)
          tick(p)
        } catch (error) {
          reject(error)
          finish()
        }
      }, 20)
      signal.addEventListener('abort', finish, { once: true })
      function finish() {
        clearTimeout(timer)
        clearInterval(interval)
        signal.removeEventListener('abort', finish)
        resolve()
      }
    })
    source.disconnect()
    return points
  } finally {
    signal.removeEventListener('abort', close)
    close()
  }
}
