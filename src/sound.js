const ambient = new Audio('/assets/Ethereal_Ambient_Music_Copyright_Free.wav')
const effects = {
  scroll: new Audio('/assets/scroll.wav'),
  portal_enter: new Audio('/assets/portal_enter.wav'),
  capsulepickup: new Audio('/assets/capsulepickup.wav'),
  'cartoon-jump-6462': new Audio('/assets/cartoon-jump-6462.mp3'),
}
const soundToggle = document.querySelector('#sound-toggle')
const ambientPositionKey = 'ambient-position'
const pendingEffectKey = 'pending-sound-effect'

ambient.loop = true
ambient.volume = 0.25
ambient.preload = 'auto'
Object.values(effects).forEach((audio) => {
  audio.volume = 0.8
  audio.preload = 'auto'
})

let enabled = localStorage.getItem('sound-enabled') !== 'false'
let ambientStarting = false
const savedAmbientPosition = sessionStorage.getItem(ambientPositionKey)
let restoringAmbient = enabled && savedAmbientPosition !== null
const activeEffects = new Map()

const updateToggle = () => {
  if (!soundToggle) return
  soundToggle.textContent = enabled ? '🔊' : '🔇'
  soundToggle.setAttribute('aria-label', enabled ? 'Désactiver le son' : 'Activer le son')
  soundToggle.setAttribute('aria-pressed', String(enabled))
}

const startAmbient = () => {
  if (!enabled || restoringAmbient || !ambient.paused || ambientStarting) return
  ambientStarting = true
  ambient.play().then(() => { ambientStarting = false }).catch((error) => {
    ambientStarting = false
    if (error.name !== 'NotAllowedError' && error.name !== 'AbortError') console.error("Impossible de lancer l'ambiance sonore.", error)
  })
}

const stopAudio = (audio) => {
  audio.pause()
  audio.currentTime = 0
}
const stopEffect = (name, audio) => {
  stopAudio(audio)
  activeEffects.get(name)?.(false)
}

updateToggle()
const restoreAmbient = () => {
  const position = Number(savedAmbientPosition)
  if (Number.isFinite(position) && ambient.duration) ambient.currentTime = position % ambient.duration
  sessionStorage.removeItem(ambientPositionKey)
  restoringAmbient = false
  startAmbient()
}
if (restoringAmbient) {
  if (ambient.readyState >= 1) restoreAmbient()
  else ambient.addEventListener('loadedmetadata', restoreAmbient, { once: true })
} else startAmbient()
document.addEventListener('pointerdown', (event) => {
  if (!soundToggle?.contains(event.target)) startAmbient()
}, { passive: true })
document.addEventListener('keydown', (event) => {
  if (event.target !== soundToggle) startAmbient()
})

soundToggle?.addEventListener('click', () => {
  enabled = !enabled
  localStorage.setItem('sound-enabled', String(enabled))
  updateToggle()
  if (enabled) startAmbient()
  else {
    stopAudio(ambient)
    Object.entries(effects).forEach(([name, audio]) => stopEffect(name, audio))
    sessionStorage.removeItem(ambientPositionKey)
    sessionStorage.removeItem(pendingEffectKey)
  }
})

export function playSound(name, startAt = 0) {
  const audio = effects[name]
  if (!audio || !enabled) return Promise.resolve(false)

  stopEffect(name, audio)
  if (Number.isFinite(startAt) && startAt > 0 && startAt < audio.duration) audio.currentTime = startAt
  return new Promise((resolve) => {
    let finished = false
    const finish = (played) => {
      if (finished) return
      finished = true
      audio.removeEventListener('ended', onEnded)
      audio.removeEventListener('error', onError)
      if (activeEffects.get(name) === finish) activeEffects.delete(name)
      resolve(played)
    }
    const onEnded = () => finish(true)
    const onError = () => {
      console.error(`Impossible de charger l'effet sonore « ${name} ».`)
      finish(false)
    }

    audio.addEventListener('ended', onEnded, { once: true })
    audio.addEventListener('error', onError, { once: true })
    activeEffects.set(name, finish)
    audio.play().catch((error) => {
      if (error.name !== 'NotAllowedError' && error.name !== 'AbortError') {
        console.error(`Impossible de jouer l'effet sonore « ${name} ».`, error)
      }
      finish(false)
    })
  })
}

const resumePendingEffect = (name, position) => {
  playSound(name, position).then((played) => {
    if (played || !enabled) {
      sessionStorage.removeItem(pendingEffectKey)
      return
    }

    const retry = () => {
      document.removeEventListener('pointerdown', retry)
      document.removeEventListener('keydown', retry)
      resumePendingEffect(name, position)
    }
    document.addEventListener('pointerdown', retry, { once: true })
    document.addEventListener('keydown', retry, { once: true })
  })
}

const pendingEffect = sessionStorage.getItem(pendingEffectKey)
if (pendingEffect) {
  const [name, position] = pendingEffect.split(':')
  if (enabled && effects[name]) {
    const resume = () => resumePendingEffect(name, Number(position))
    if (effects[name].readyState >= 1) resume()
    else effects[name].addEventListener('loadedmetadata', resume, { once: true })
  } else sessionStorage.removeItem(pendingEffectKey)
}

window.addEventListener('pagehide', () => {
  if (enabled) {
    sessionStorage.setItem(ambientPositionKey, String(ambient.currentTime))
    const activeEffect = Object.entries(effects).find(([, audio]) => !audio.paused)
    if (activeEffect) sessionStorage.setItem(pendingEffectKey, `${activeEffect[0]}:${activeEffect[1].currentTime}`)
  } else sessionStorage.removeItem(ambientPositionKey)
})
