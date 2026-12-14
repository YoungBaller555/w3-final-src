import './style.css'
import 'photoswipe/style.css'
import PhotoSwipeLightbox from 'photoswipe/lightbox'
import './contact.js'
import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'

gsap.registerPlugin(SplitText, MotionPathPlugin, ScrollTrigger, DrawSVGPlugin)

const lightbox = document.querySelector('#skyhigh-gallery')

if (lightbox) {
  const lightboxInstance = new PhotoSwipeLightbox({
    gallery: '#skyhigh-gallery',
    children: 'a',
    pswpModule: () => import('photoswipe'),
  })

  lightboxInstance.init()
}

const ludiqueLink = document.querySelector('#ludique-link')

if (ludiqueLink) {
  gsap.set(ludiqueLink, { opacity: 0, y: 30, scale: 0.96 })

  gsap.to(ludiqueLink, {
    opacity: 1,
    y: 0,
    scale: 1,
    duration: 0.9,
    ease: 'back.out(1.5)',
  })

  gsap.to('#ludique-orb-one', {
    x: 38,
    y: 18,
    duration: 3,
    repeat: -1,
    yoyo: true,
    ease: 'sine.inOut',
  })

  gsap.to('#ludique-orb-two', {
    x: -32,
    y: -14,
    duration: 3.6,
    repeat: -1,
    yoyo: true,
    ease: 'sine.inOut',
  })

  ludiqueLink.addEventListener('mouseenter', () => {
    gsap.to(ludiqueLink, {
      y: -6,
      scale: 1.015,
      duration: 0.35,
      ease: 'power2.out',
    })
  })

  ludiqueLink.addEventListener('mouseleave', () => {
    gsap.to(ludiqueLink, {
      y: 0,
      scale: 1,
      duration: 0.35,
      ease: 'power2.out',
    })
  })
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

const energyElements = document.querySelectorAll('.energy')
const scrollElements = document.querySelectorAll('.scroll')

if (energyElements.length) {
  const energyTimeline = gsap.timeline({ repeat: -1, yoyo: true })

  energyTimeline
    .to(energyElements, { duration: 1, opacity: 1, stagger: 0.2 })
    .to(energyElements, { duration: 1, opacity: 0, stagger: 0.2 })
}

if (scrollElements.length) {
  const scrollTimeline = gsap.timeline({
    scrollTrigger: {
      trigger: scrollElements[0],
      start: 'top bottom',
      end: 'bottom top',
      scrub: true,
    },
  })

  scrollTimeline.fromTo(
    scrollElements,
    { y: 50, opacity: 0 },
    { y: 0, opacity: 1, duration: 1, stagger: 0.2 }
  )
}

const timelineScene = document.querySelector('#skyhigh-timeline')

if (timelineScene) {
  const timeline = gsap.timeline({ repeat: -1, repeatDelay: 1 })

  timeline
    .set('#timeline-energy', { xPercent: -50, yPercent: -50, scale: 0, opacity: 0, rotation: -30 })
    .set('#timeline-scroll', { xPercent: -50, y: 80, opacity: 0 })
    .to('#timeline-energy', {
      scale: 1,
      opacity: 1,
      rotation: 0,
      duration: 1,
      ease: 'back.out(1.7)',
    })
    .to('#timeline-energy', {
      y: -25,
      rotation: 8,
      duration: 0.8,
      ease: 'sine.inOut',
    })
    .to('#timeline-scroll', {
      y: 0,
      opacity: 1,
      duration: 0.9,
      ease: 'power3.out',
    }, '-=0.25')
    .to('#timeline-energy', {
      y: 10,
      rotation: -8,
      duration: 0.8,
      ease: 'sine.inOut',
    })
    .to(['#timeline-energy', '#timeline-scroll'], {
      opacity: 0,
      scale: 0.9,
      duration: 0.7,
      ease: 'power2.in',
    }, '+=0.4')
}

const gameEnergyScene = document.querySelector('#game-energy')

if (gameEnergyScene) {
  const energy = gameEnergyScene.querySelector('img')

  gsap.set(energy, { xPercent: -50, yPercent: -50, scale: 0, opacity: 0 })

  const energyTimeline = gsap.timeline({ repeat: -1, repeatDelay: 0.6 })

  energyTimeline
    .to(energy, {
      scale: 1,
      opacity: 1,
      duration: 0.8,
      ease: 'back.out(1.7)',
    })
    .to(energy, {
      yPercent: -58,
      rotation: 12,
      duration: 0.7,
      ease: 'sine.inOut',
    })
    .to(energy, {
      yPercent: -50,
      rotation: -12,
      duration: 0.7,
      ease: 'sine.inOut',
    })
    .to(energy, {
      yPercent: -50,
      rotation: 0,
      scale: 0.85,
      opacity: 0,
      duration: 0.7,
      ease: 'power2.in',
    }, '+=0.3')
}

const realscrollScene = document.querySelector('#realscroll-timeline')

if (realscrollScene) {
  const realscrollLink = realscrollScene.querySelector('a')

  gsap.set(realscrollLink, {
    xPercent: -50,
    yPercent: -50,
    y: 0,
    x: 180,
    scale: 0.72,
    opacity: 0,
    transformOrigin: 'center center',
  })

  const realscrollTimeline = gsap.timeline({ repeat: -1, repeatDelay: 0.8 })

  realscrollTimeline
    .to(realscrollLink, {
      x: 0,
      y: 0,
      opacity: 1,
      scale: 0.82,
      duration: 1.2,
      ease: 'power3.out',
    })
    .to(realscrollLink, {
      y: 0,
      scale: 0.88,
      duration: 0.8,
      ease: 'sine.inOut',
    })
    .to(realscrollLink, {
      x: -180,
      y: 0,
      scale: 0.72,
      opacity: 0,
      duration: 1,
      ease: 'power3.in',
    })
}

const pageTitle = document.querySelector('.page-title:not(.split-title)')

if (pageTitle) {
  const titleSplit = SplitText.create(pageTitle, { type: 'chars' })

  gsap.from(titleSplit.chars, {
    y: 35,
    opacity: 0,
    rotation: 8,
    duration: 0.6,
    stagger: 0.05,
    ease: 'back.out(1.7)',
  })
}

const logoMotionScene = document.querySelector('#logo-motion-scene')

if (logoMotionScene) {
  const logoMotionItem = logoMotionScene.querySelector('#logo-motion-item')

  gsap.set(logoMotionItem, {
    scale: 0.75,
    opacity: 0,
  })

  gsap.timeline({
    scrollTrigger: {
      trigger: logoMotionScene,
      start: 'top 85%',
      end: 'bottom 35%',
      scrub: 1,
      toggleActions: 'play none none reverse',
    },
  })
    .to(logoMotionItem, {
      opacity: 1,
      duration: 0.15,
    })
    .to(logoMotionItem, {
      duration: 1,
      ease: 'none',
      scale: 1,
      motionPath: {
        path: '#logo-motion-path',
        align: '#logo-motion-path',
        alignOrigin: [0.5, 0.5],
        autoRotate: true,
      },
    })
    .to(logoMotionItem, {
      opacity: 0,
      scale: 0.75,
      duration: 0.15,
    })
}

const logoDrawScene = document.querySelector('#logo-draw-scene')

if (logoDrawScene) {
  const logoDrawContainer = logoDrawScene.querySelector('#logo-draw-container')

  fetch('/assets/logo_no_background.svg')
    .then((response) => {
      if (!response.ok) throw new Error('Impossible de charger le logo SVG')
      return response.text()
    })
    .then((svgMarkup) => {
      logoDrawContainer.innerHTML = svgMarkup

      const svg = logoDrawContainer.querySelector('svg')
      const paths = logoDrawContainer.querySelectorAll('path')

      if (!svg || !paths.length) return

      svg.setAttribute('class', 'h-auto w-full')
      svg.setAttribute('fill', 'none')

      paths.forEach((path) => {
        path.setAttribute('fill', 'none')
        path.setAttribute('stroke', 'currentColor')
        path.setAttribute('stroke-width', '1.5')
        path.setAttribute('stroke-linecap', 'round')
        path.setAttribute('stroke-linejoin', 'round')
      })

      gsap.set(paths, { drawSVG: '0%' })

      gsap.timeline({
        scrollTrigger: {
          trigger: logoDrawScene,
          start: 'top 85%',
          end: 'bottom 35%',
          scrub: 1,
        },
      })
        .to(paths, {
          drawSVG: '100%',
          duration: 1,
          stagger: 0.015,
          ease: 'none',
        })
        .to(paths, {
          fill: 'currentColor',
          duration: 0.35,
          stagger: 0.015,
        })
    })
    .catch(() => {
      logoDrawContainer.textContent = ''
    })
}

const splitTitles = document.querySelectorAll('.split-title')

splitTitles.forEach((title) => {
  const titleSplit = SplitText.create(title, { type: 'chars' })

  gsap.from(titleSplit.chars, {
    y: 35,
    opacity: 0,
    rotation: 8,
    duration: 0.6,
    stagger: 0.05,
    ease: 'back.out(1.7)',
  })
})

