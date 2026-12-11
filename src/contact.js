import emailjs from '@emailjs/browser'

const formulaire = document.querySelector('#formulaire-contact')

if (formulaire) {
  emailjs.init({ publicKey: 'nAJKNHs5lb7xe2OMx' })

  const SERVICE_ID = 'service_nipsx7r'
  const TEMPLATE_ID = 'template_fxzitjm'
  const bouton = formulaire.querySelector("button[type='submit']")
  const retour = document.querySelector('#retour-envoi')

  formulaire.addEventListener('submit', (event) => {
    event.preventDefault()

    if (bouton) bouton.disabled = true

    const templateParams = {
      mon_sujet: formulaire.elements.sujet?.value ?? '',
      mon_message: formulaire.elements.message?.value ?? '',
      email: formulaire.elements.courriel?.value ?? '',
    }

    emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams)
      .then(() => {
        if (retour) {
          retour.className = 'alert alert-success'
          retour.textContent = 'Merci ! Votre message a bien été envoyé.'
        }
        formulaire.reset()
      })
      .catch(() => {
        if (retour) {
          retour.className = 'alert alert-error'
          retour.textContent = "Oups ! L'envoi a échoué. Veuillez réessayer plus tard."
        }
      })
      .finally(() => {
        if (bouton) bouton.disabled = false
      })
  })
}
