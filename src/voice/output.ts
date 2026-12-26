// Some devices can play a recording in a media element while Web Audio
// stays suspended. Neither startup promise is guaranteed to settle.
async function started(request: Promise<void>, ms: number) {
  let timer = 0
  const stalled = new Promise<never>((_, reject) => {
    timer = window.setTimeout(() => reject(new Error('Audio did not start')), ms)
  })
  try {
    await Promise.race([request, stalled])
  } finally {
    clearTimeout(timer)
  }
}

// A timed-out resume may stay pending until the tab closes. Subsequent
// clicks can use the recording immediately, without queuing more resumes.
const pending = new WeakSet<AudioContext>()
export async function resumeOutput(ctx: AudioContext) {
  if (ctx.state === 'running') return true
  if (pending.has(ctx)) return false
  try {
    const request = ctx.resume()
    pending.add(ctx)
    await started(
      request.finally(() => pending.delete(ctx)),
      1000,
    )
    return ctx.state !== 'closed'
  } catch (error) {
    if (ctx.state !== 'closed') console.warn('Web Audio unavailable', error)
    return false
  }
}

export function playRecording(audio: HTMLAudioElement) {
  // A local recording may still need to download on a slow connection.
  return started(audio.play(), 8000)
}
