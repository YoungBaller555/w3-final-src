import './style.css'
import 'photoswipe/style.css'
import PhotoSwipeLightbox from 'photoswipe/lightbox'
import './contact.js'

const lightbox = document.querySelector('#skyhigh-gallery')

if (lightbox) {
  const lightboxInstance = new PhotoSwipeLightbox({
    gallery: '#skyhigh-gallery',
    children: 'a',
    pswpModule: () => import('photoswipe'),
  })

  lightboxInstance.init()
}

const themeControllers = document.querySelectorAll('.theme-controller')
const savedTheme = localStorage.getItem('site-theme')
const preferredTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
const currentTheme = savedTheme === 'dark' || savedTheme === 'light' ? savedTheme : preferredTheme

function applyTheme(theme) {
  const isDark = theme === 'dark'
  document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light')
  document.documentElement.style.colorScheme = isDark ? 'dark' : 'light'

  themeControllers.forEach((controller) => {
    controller.checked = isDark
    controller.setAttribute('aria-checked', String(isDark))
    controller.setAttribute('aria-label', isDark ? 'Activer le thème clair' : 'Activer le thème sombre')
  })
}

applyTheme(currentTheme)

themeControllers.forEach((controller) => {
  controller.addEventListener('change', () => {
    const theme = controller.checked ? 'dark' : 'light'
    applyTheme(theme)
    localStorage.setItem('site-theme', theme)
  })
})

const soundToggle = document.querySelector('#sound-toggle')

if (soundToggle) {
  let soundEnabled = false

  soundToggle.addEventListener('click', () => {
    soundEnabled = !soundEnabled
    soundToggle.textContent = soundEnabled ? '🔊' : '🔇'
    soundToggle.setAttribute('aria-label', soundEnabled ? 'Désactiver le son' : 'Activer le son')
    soundToggle.setAttribute('aria-pressed', String(soundEnabled))
  })
}

