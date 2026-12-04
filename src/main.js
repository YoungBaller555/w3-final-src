import './style.css'

const themeControllers = document.querySelectorAll('.theme-controller')
const savedTheme = localStorage.getItem('site-theme') || 'light'

document.documentElement.dataset.theme = savedTheme

themeControllers.forEach((controller) => {
  controller.checked = savedTheme !== 'light'

  controller.addEventListener('change', () => {
    const theme = controller.checked ? 'synthwave' : 'light'
    document.documentElement.dataset.theme = theme
    localStorage.setItem('site-theme', theme)

    themeControllers.forEach((otherController) => {
      if (otherController !== controller) {
        otherController.checked = controller.checked
      }
    })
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

