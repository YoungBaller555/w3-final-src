import './style.css'; import 'photoswipe/style.css'; import './contact.js'
import PhotoSwipeLightbox from 'photoswipe/lightbox'
import gsap from 'gsap'; import { SplitText } from 'gsap/SplitText'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'; import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'

// Son ambiant, effets et reprise après navigation.
const ambient = new Audio('/assets/Ethereal_Ambient_Music_Copyright_Free.wav')
const effects = {
  scroll: new Audio('/assets/scroll.wav'), portal_enter: new Audio('/assets/portal_enter.wav'),
  capsulepickup: new Audio('/assets/capsulepickup.wav'),
  'cartoon-jump-6462': new Audio('/assets/cartoon-jump-6462.mp3'),
}
const soundToggle = document.querySelector('#sound-toggle')
const AP = 'ambient-position', PE = 'pending-sound-effect'
ambient.loop = true; ambient.volume = 0.25; ambient.preload = 'auto'
Object.values(effects).forEach((audio) => { audio.volume = 0.8; audio.preload = 'auto' })
let enabled = localStorage.getItem('sound-enabled') !== 'false'
let starting = false
const savedAmbientPosition = sessionStorage.getItem(AP)
let restoring = enabled && savedAmbientPosition !== null
const activeEffects = new Map()
const stop = (audio) => { audio.pause(); audio.currentTime = 0 }
const updateToggle = () => {
  if (!soundToggle) return
  soundToggle.textContent = enabled ? '🔊' : '🔇'
  soundToggle.setAttribute('aria-label', enabled ? 'Désactiver le son' : 'Activer le son')
  soundToggle.setAttribute('aria-pressed', String(enabled))
}
const startAmbient = () => {
  if (!enabled || restoring || !ambient.paused || starting) return
  starting = true
  ambient.play().then(() => { starting = false }).catch((error) => {
    starting = false
    if (error.name !== 'NotAllowedError' && error.name !== 'AbortError') console.error("Impossible de lancer l'ambiance sonore.", error)
  })
}
const playSound = (name, startAt = 0) => {
  const audio = effects[name]
  if (!audio || !enabled) return Promise.resolve(false)
  stop(audio)
  if (Number.isFinite(startAt) && startAt > 0 && startAt < audio.duration) audio.currentTime = startAt
  return new Promise((resolve) => {
    let finished = false
    const finish = (played) => {
      if (finished) return
      finished = true
      audio.removeEventListener('ended', ended); audio.removeEventListener('error', failed)
      if (activeEffects.get(name) === finish) activeEffects.delete(name)
      resolve(played)
    }
    const ended = () => finish(true)
    const failed = () => { console.error(`Impossible de charger l'effet sonore « ${name} ».`); finish(false) }
    audio.addEventListener('ended', ended, { once: true })
    audio.addEventListener('error', failed, { once: true })
    activeEffects.set(name, finish)
    audio.play().catch((error) => {
      if (error.name !== 'NotAllowedError' && error.name !== 'AbortError') console.error(`Impossible de jouer l'effet sonore « ${name} ».`, error)
      finish(false)
    })
  })
}
updateToggle()
const restoreAmbient = () => {
  const position = Number(savedAmbientPosition)
  if (Number.isFinite(position) && ambient.duration) ambient.currentTime = position % ambient.duration
  sessionStorage.removeItem(AP); restoring = false; startAmbient()
}
if (restoring) {
  if (ambient.readyState >= 1) restoreAmbient()
  else ambient.addEventListener('loadedmetadata', restoreAmbient, { once: true })
} else startAmbient()
document.addEventListener('pointerdown', (event) => { if (!soundToggle?.contains(event.target)) startAmbient() }, { passive: true })
document.addEventListener('keydown', (event) => { if (event.target !== soundToggle) startAmbient() })
soundToggle?.addEventListener('click', () => {
  enabled = !enabled
  localStorage.setItem('sound-enabled', String(enabled)); updateToggle()
  if (enabled) startAmbient()
  else {
    stop(ambient)
    Object.entries(effects).forEach(([name, audio]) => { stop(audio); activeEffects.get(name)?.(false) })
    sessionStorage.removeItem(AP); sessionStorage.removeItem(PE)
  }
})
const resumeEffect = (name, position) => {
  playSound(name, position).then((played) => {
    if (played || !enabled) { sessionStorage.removeItem(PE); return }
    const retry = () => { document.removeEventListener('pointerdown', retry); document.removeEventListener('keydown', retry); resumeEffect(name, position) }
    document.addEventListener('pointerdown', retry, { once: true }); document.addEventListener('keydown', retry, { once: true })
  })
}
const pendingEffect = sessionStorage.getItem(PE)
if (pendingEffect) {
  const [name, position] = pendingEffect.split(':')
  if (enabled && effects[name]) {
    const resume = () => resumeEffect(name, Number(position))
    if (effects[name].readyState >= 1) resume()
    else effects[name].addEventListener('loadedmetadata', resume, { once: true })
  } else sessionStorage.removeItem(PE)
}
window.addEventListener('pagehide', () => {
  if (enabled) {
    sessionStorage.setItem(AP, String(ambient.currentTime))
    const active = Object.entries(effects).find(([, audio]) => !audio.paused)
    if (active) sessionStorage.setItem(PE, `${active[0]}:${active[1].currentTime}`)
  } else sessionStorage.removeItem(AP)
})
window.addEventListener('play-sound', (event) => playSound(event.detail))

// Configuration GSAP partagée et fonctions utilitaires.
gsap.registerPlugin(SplitText, MotionPathPlugin, ScrollTrigger, DrawSVGPlugin)
const $ = (s, root = document) => root.querySelector(s), $$ = (s, root = document) => root.querySelectorAll(s)
const loop = (repeatDelay = 0, yoyo = false) => gsap.timeline({ repeat: -1, repeatDelay, yoyo })
const scrollOptions = (trigger, options = {}) => ({ trigger, start: 'top 85%', end: 'bottom 35%', scrub: 1, ...options })
const revealTitle = (title) => gsap.from(SplitText.create(title, { type: 'chars' }).chars, {
  y: 35, opacity: 0, rotation: 8, duration: 0.6, stagger: 0.05, ease: 'back.out(1.7)',
})
const addSoundInteraction = (scene, sound) => {
  const play = () => playSound(sound)
  scene.addEventListener('click', play)
  scene.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); play() }
  })
}

const gallery = $('#skyhigh-gallery')
// Ouvre les images de la galerie dans PhotoSwipe.
if (gallery) { const lightbox = new PhotoSwipeLightbox({ gallery: '#skyhigh-gallery', children: 'a', pswpModule: () => import('photoswipe') }); lightbox.init() }

// Anime le lien vers le jeu complet et ses orbes décoratifs.
const ludiqueLink = $('#ludique-link')
if (ludiqueLink) {
  gsap.set(ludiqueLink, { opacity: 0, y: 30, scale: 0.96 })
  gsap.to(ludiqueLink, { opacity: 1, y: 0, scale: 1, duration: 0.9, ease: 'back.out(1.5)' })
  ;[['#ludique-orb-one', 38, 18, 3], ['#ludique-orb-two', -32, -14, 3.6]].forEach(([s, x, y, duration]) =>
    gsap.to(s, { x, y, duration, repeat: -1, yoyo: true, ease: 'sine.inOut' }))
  Object.entries({ mouseenter: { y: -6, scale: 1.015 }, mouseleave: { y: 0, scale: 1 } }).forEach(([event, vars]) =>
    ludiqueLink.addEventListener(event, () => gsap.to(ludiqueLink, { ...vars, duration: 0.35, ease: 'power2.out' })))
}

// Mémorise le thème choisi.
const themeControllers = $$('.theme-controller')
const applyTheme = (theme) => {
  const dark = theme === 'dark'
  document.documentElement.setAttribute('data-theme', theme); document.documentElement.style.colorScheme = theme
  themeControllers.forEach((c) => {
    c.checked = dark; c.setAttribute('aria-checked', String(dark))
    c.setAttribute('aria-label', dark ? 'Activer le thème clair' : 'Activer le thème sombre')
  })
}
const savedTheme = localStorage.getItem('site-theme')
const preferredTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
applyTheme(savedTheme === 'dark' || savedTheme === 'light' ? savedTheme : preferredTheme)
themeControllers.forEach((c) => c.addEventListener('change', () => {
  const theme = c.checked ? 'dark' : 'light'; applyTheme(theme); localStorage.setItem('site-theme', theme)
}))

// Animations d'énergie et de défilement, communes ou propres aux pages.
const energy = $$('.energy'), scroll = $$('.scroll')
if (energy.length) loop(0, true).to(energy, { duration: 1, opacity: 1, stagger: 0.2 }).to(energy, { duration: 1, opacity: 0, stagger: 0.2 })
if (scroll.length) gsap.timeline({ scrollTrigger: { trigger: scroll[0], start: 'top bottom', end: 'bottom top', scrub: true } })
  .fromTo(scroll, { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.2 })

if ($('#skyhigh-timeline')) loop(1)
  .set('#timeline-energy', { xPercent: -50, yPercent: -50, scale: 0, opacity: 0, rotation: -30 })
  .set('#timeline-scroll', { xPercent: -50, y: 80, opacity: 0 })
  .to('#timeline-energy', { scale: 1, opacity: 1, rotation: 0, duration: 1, ease: 'back.out(1.7)' })
  .to('#timeline-energy', { y: -25, rotation: 8, duration: 0.8, ease: 'sine.inOut' })
  .to('#timeline-scroll', { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out' }, '-=0.25')
  .to('#timeline-energy', { y: 10, rotation: -8, duration: 0.8, ease: 'sine.inOut' })
  .to(['#timeline-energy', '#timeline-scroll'], { opacity: 0, scale: 0.9, duration: 0.7, ease: 'power2.in' }, '+=0.4')

const gameScene = $('#game-energy')
if (gameScene) {
  addSoundInteraction(gameScene, 'capsulepickup')
  const item = $('img', gameScene); gsap.set(item, { xPercent: -50, yPercent: -50, scale: 0, opacity: 0 })
  loop(0.6).to(item, { scale: 1, opacity: 1, duration: 0.8, ease: 'back.out(1.7)' })
    .to(item, { yPercent: -58, rotation: 12, duration: 0.7, ease: 'sine.inOut' })
    .to(item, { yPercent: -50, rotation: -12, duration: 0.7, ease: 'sine.inOut' })
    .to(item, { yPercent: -50, rotation: 0, scale: 0.85, opacity: 0, duration: 0.7, ease: 'power2.in' }, '+=0.3')
}

const realscrollScene = $('#realscroll-timeline')
if (realscrollScene) {
  const link = $('a', realscrollScene)
  gsap.set(link, { xPercent: -50, yPercent: -50, y: 0, x: 180, scale: 0.72, opacity: 0, transformOrigin: 'center center' })
  loop(0.8).to(link, { x: 0, y: 0, opacity: 1, scale: 0.82, duration: 1.2, ease: 'power3.out' })
    .to(link, { y: 0, scale: 0.88, duration: 0.8, ease: 'sine.inOut' })
    .to(link, { x: -180, y: 0, scale: 0.72, opacity: 0, duration: 1, ease: 'power3.in' })
  link.addEventListener('click', (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    if (localStorage.getItem('sound-enabled') !== 'false') sessionStorage.setItem('pending-sound-effect', 'scroll:0')
    window.location.assign(link.href)
  })
}

// Anime les titres caractère par caractère.
$$('.page-title:not(.split-title), .split-title').forEach(revealTitle)

// Déplace le logo le long du tracé SVG au défilement.
const logoMotionScene = $('#logo-motion-scene')
if (logoMotionScene) {
  const item = $('#logo-motion-item', logoMotionScene); gsap.set(item, { scale: 0.75, opacity: 0 })
  gsap.timeline({ scrollTrigger: scrollOptions(logoMotionScene, { invalidateOnRefresh: true, toggleActions: 'play none none reverse' }) })
    .to(item, { opacity: 1, duration: 0.15 })
    .to(item, {
      duration: 1, ease: 'none', scale: 1, motionPath: {
        path: '#logo-motion-path', align: '#logo-motion-path', alignOrigin: [0.5, 0.5], autoRotate: true,
      }
    })
    .to(item, { opacity: 0, scale: 0.75, duration: 0.15 })
}

// Charge le logo SVG, puis le trace et le remplit à son entrée dans la fenêtre.
const logoDrawScene = $('#logo-draw-scene')
if (logoDrawScene) {
  addSoundInteraction(logoDrawScene, 'cartoon-jump-6462')
  const container = $('#logo-draw-container', logoDrawScene)
  fetch('/assets/logo_no_background.svg')
    .then((r) => { if (!r.ok) throw new Error('Impossible de charger le logo SVG'); return r.text() })
    .then((markup) => {
      container.innerHTML = markup
      const svg = $('svg', container), paths = $$('path', container)
      if (!svg || !paths.length) return
      svg.setAttribute('class', 'h-auto w-full'); svg.setAttribute('fill', 'none')
      paths.forEach((p) => {
        p.setAttribute('fill', 'none'); p.setAttribute('stroke', 'currentColor'); p.setAttribute('stroke-width', '1.5')
        p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round')
      })
      gsap.set(paths, { drawSVG: '0%' })
      gsap.timeline({ scrollTrigger: scrollOptions(logoDrawScene) })
        .to(paths, { drawSVG: '100%', duration: 1, stagger: 0.015, ease: 'none' })
        .to(paths, { fill: 'currentColor', duration: 0.35, stagger: 0.015 })
    })
    .catch(() => { container.textContent = '' })
}
