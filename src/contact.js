import emailjs from '@emailjs/browser'

const form = document.querySelector('#formulaire-contact')
if (form) {
  emailjs.init({ publicKey: 'nAJKNHs5lb7xe2OMx' })
  const button = form.querySelector("button[type='submit']")
  const feedback = document.querySelector('#retour-envoi')
  const notify = (type, message) => {
    if (feedback) { feedback.className = `alert alert-${type}`; feedback.textContent = message }
  }
  form.addEventListener('submit', async (event) => {
    event.preventDefault(); if (button) button.disabled = true
    try {
      await emailjs.send('service_nipsx7r', 'template_fxzitjm', {
        mon_sujet: form.elements.sujet?.value ?? '', mon_message: form.elements.message?.value ?? '',
        email: form.elements.courriel?.value ?? '',
      })
      notify('success', 'Merci ! Votre message a bien été envoyé.'); form.reset()
      window.dispatchEvent(new CustomEvent('play-sound', { detail: 'portal_enter' }))
    } catch { notify('error', "Oups ! L'envoi a échoué. Veuillez réessayer plus tard.") }
    finally { if (button) button.disabled = false }
  })
}
