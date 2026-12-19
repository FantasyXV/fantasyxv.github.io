import {
  Output,
  BufferTarget,
  Mp4OutputFormat,
  WebMOutputFormat,
  CanvasSource,
  AudioBufferSource,
  Quality,
  canEncodeAudio,
  canEncodeVideo,
} from 'mediabunny'
import { project } from './shots'
import { fps, runtime, type Shot } from './edit'

// Render a fresh frame per timestamp. Recording a real-time screen preview
// would drop frames if the viewer were busy or another tab took focus.
export async function encode(
  shots: Shot[],
  music: AudioBuffer | undefined,
  signal: AbortSignal,
  progress: (n: number) => void,
) {
  const width = 1280,
    height = 720
  const seconds = runtime(shots) / 10
  const frames = runtime(shots) * 3
  const video = { width, height, quality: new Quality('high') }
  const audio = { numberOfChannels: 2, sampleRate: 48000, quality: new Quality('high') }
  const mp4 = (await canEncodeVideo('avc', video)) && (!music || (await canEncodeAudio('aac', audio)))
  if (!mp4 && (!(await canEncodeVideo('vp8', video)) || (music && !(await canEncodeAudio('opus', audio)))))
    return null
  signal.throwIfAborted()
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d', { alpha: false })!
  const view = project(width)
  const target = new BufferTarget()
  const output = new Output({ target, format: mp4 ? new Mp4OutputFormat() : new WebMOutputFormat() })
  const track = new CanvasSource(canvas, { codec: mp4 ? 'avc' : 'vp8', quality: video.quality })
  output.addVideoTrack(track, { frameRate: fps })
  const sound = music
    ? new AudioBufferSource({ codec: mp4 ? 'aac' : 'opus', quality: audio.quality })
    : undefined
  if (sound) output.addAudioTrack(sound)
  try {
    await output.start()
    if (sound && music) {
      // Mix and resample a short stereo excerpt with a soft release.
      const ctx = new OfflineAudioContext(2, Math.round(seconds * 48000), 48000)
      const source = ctx.createBufferSource(),
        volume = ctx.createGain()
      source.buffer = music
      volume.gain.setValueAtTime(0.78, Math.max(0, seconds - 0.72))
      volume.gain.linearRampToValueAtTime(0, seconds)
      source.connect(volume).connect(ctx.destination)
      source.start()
      const clip = await ctx.startRendering()
      signal.throwIfAborted()
      await sound.add(clip)
      sound.close()
    }
    for (let i = 0; i < frames; i++) {
      signal.throwIfAborted()
      view.render(ctx, shots, i / 3)
      await track.add(i / fps, 1 / fps)
      if (i % 9 === 0) {
        progress(i / frames)
        await new Promise((resolve) => setTimeout(resolve, 0))
      }
    }
    track.close()
    await output.finalize()
    signal.throwIfAborted()
    const extension = mp4 ? 'mp4' : 'webm'
    return { blob: new Blob([target.buffer!], { type: 'video/' + extension }), extension }
  } finally {
    if (output.state === 'started') await output.cancel()
    canvas.width = canvas.height = 1
  }
}
