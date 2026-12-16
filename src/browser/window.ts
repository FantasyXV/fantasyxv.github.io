import { switchLang } from '../html'
const t = switchLang(document.documentElement.lang === 'en' ? 'en' : 'zh')

export function studioWindow() {
  const light = document.querySelector<HTMLButtonElement>('.change-light')!
  const night = document.querySelector<HTMLImageElement>('.night-art')!
  const studio = document.querySelector<HTMLElement>('.studio')!
  document
    .querySelectorAll<HTMLElement>('.pin, .scene-controls, .play-piano')
    .forEach((el) => (el.hidden = false))
  light.onclick = async () => {
    const turnOn = !studio.classList.contains('night')
    if (turnOn && night.hidden) {
      light.disabled = true
      night.src = '/images/taipei-night.webp'
      try {
        await night.decode()
        night.hidden = false
        // Establish the transparent starting frame before the light changes.
        night.getBoundingClientRect()
      } catch (error) {
        console.warn('Night illustration unavailable', error)
        const retry = t('Retry night view', '重試夜景')
        light.setAttribute('aria-label', retry)
        light.querySelector('span')!.textContent = retry
        return
      } finally {
        light.disabled = false
      }
    }
    studio.classList.toggle('night', turnOn)
    const name = turnOn ? t('Sunset', '夕陽') : t('Night view', '夜景')
    light.setAttribute('aria-label', name)
    light.querySelector('span')!.textContent = name
  }
  for (const dialog of document.querySelectorAll<HTMLDialogElement>('.workshop, .piano')) {
    dialog.querySelector<HTMLButtonElement>('.dismiss')!.onclick = () => dialog.close()
    dialog.addEventListener('click', (e) => {
      if (e.target !== dialog) return
      const rect = dialog.getBoundingClientRect()
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom)
        dialog.close()
    })
  }
  piano(document.querySelector<HTMLDialogElement>('.piano')!)
}

// A short decaying note with a brighter attack. Play only on a deliberate key press.
function piano(dialog: HTMLDialogElement) {
  let sound: AudioContext | undefined
  const keys = [...dialog.querySelectorAll<HTMLButtonElement>('[data-note]')]
  const status = dialog.querySelector<HTMLElement>('[role=status]')!
  for (const btn of document.querySelectorAll<HTMLButtonElement>('.piano-pin, .play-piano'))
    btn.onclick = () => dialog.showModal()
  async function strike(key: HTMLButtonElement) {
    key.classList.add('sounding')
    setTimeout(() => key.classList.remove('sounding'), 200)
    try {
      sound ??= new AudioContext()
      if (sound.state === 'suspended') await sound.resume()
      if (!sound || !dialog.open) return
      const pitch = 440 * 2 ** ((Number(key.dataset.note) - 9) / 12)
      const start = sound.currentTime
      for (const [partial, gain, length] of [
        [1, 0.14, 1.85],
        [2.001, 0.062, 0.9],
        [3.003, 0.035, 0.54],
        [4.008, 0.016, 0.23],
        [6.02, 0.008, 0.14],
      ]) {
        const source = sound.createOscillator()
        const volume = sound.createGain()
        source.frequency.value = pitch * partial
        volume.gain
          .setValueAtTime(0, start)
          .linearRampToValueAtTime(gain, start + 0.006)
          .exponentialRampToValueAtTime(0.00001, start + length)
        source.connect(volume).connect(sound.destination)
        source.start(start)
        source.stop(start + length)
      }
      status.textContent = ''
    } catch (error) {
      status.textContent = t('Your browser could not play sound.', '瀏覽器無法播放聲音。')
      console.warn(error)
    }
  }
  for (const key of keys) {
    key.onpointerdown = (e) => {
      if (e.button === 0) void strike(key)
    }
    key.onclick = (e) => {
      if (e.detail === 0) void strike(key)
    }
  }
  dialog.onkeydown = (e) => {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
    const key = keys.find((k) => k.textContent === e.key.toUpperCase())
    if (key) {
      e.preventDefault()
      void strike(key)
    }
  }
  dialog.onclose = () => {
    if (sound && sound.state !== 'closed') void sound.close().catch((e) => console.warn(e))
    sound = undefined
  }
}
