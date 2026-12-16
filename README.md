# SKYHIGH

SKYHIGH est un site web étudiant présentant l'univers, les fonctionnalités et le parcours du jeu SKYHIGH.

## Pages

- **Accueil** : présentation du projet, vidéo, logo animé et lancement.
- **Jeu** : galerie PhotoSwipe, lien vers le jeu complet, vidéos, explications et contrôles.
- **Contact** : formulaire envoyé avec EmailJS.

## Fonctionnalités

- Animation GSAP avec SplitText, MotionPathPlugin, ScrollTrigger et DrawSVGPlugin.
- Thèmes clair et sombre enregistrés localement.
- Ambiance sonore, effets sonores et bouton pour activer ou désactiver le son.
- Reprise de la position audio lors des changements de page.
- Galerie PhotoSwipe en plein écran.
- Formulaire de contact avec messages de confirmation ou d'erreur.
- Interface responsive avec Tailwind CSS et DaisyUI.

## Technologies

- HTML5
- CSS3
- JavaScript ESM
- Vite
- GSAP
- Tailwind CSS
- DaisyUI
- PhotoSwipe
- EmailJS

## Installation

Prérequis : Node.js 18 ou une version plus récente.

```bash
npm install
npm run dev
```

Ouvrir ensuite l'adresse indiquée par Vite dans le terminal.

## Commandes

```bash
npm run dev      # Lance le serveur de développement
npm run build    # Crée la version de production dans dist/
npm run preview  # Prévisualise la version de production
```

## Structure

```text
assets/       Médias, images, vidéos et sons
src/
  main.js     Comportements, sons et animations
  contact.js  Envoi du formulaire de contact
  style.css   Styles du projet
index.html    Page d'accueil
jeu.html      Page de présentation du jeu
contact.html  Page de contact
```

## Auteur

Projet étudiant réalisé par Vasile Dominique Sulici.

**Programme :** Techniques d'intégration multimédia, Collège Montmorency.

**Assets :** Papermouse Productions.

## Assistance de l'IA

Claude et GPT-6, utilisés dans Copilot pour VS Code, ont aidé à faire fonctionner les animations GSAP et à améliorer la structure du code JavaScript.
