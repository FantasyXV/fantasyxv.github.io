// Use the native slider's bounded value and keep the visible track in sync
// after a drag, a keyboard edit or a restored experiment.
export function fillTrack(input: HTMLInputElement) {
  const low = Number(input.min),
    high = Number(input.max)
  input.style.setProperty('--fill', ((input.valueAsNumber - low) * 100) / (high - low) + '%')
}
