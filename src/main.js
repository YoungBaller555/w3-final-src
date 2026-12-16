import './style.css'; import 'photoswipe/style.css'; import './contact.js'
import PhotoSwipeLightbox from 'photoswipe/lightbox'
import gsap from 'gsap'; import { SplitText } from 'gsap/SplitText'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'; import { ScrollTrigger } from 'gsap/ScrollTrigger'; import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
import ambientUrl from '../assets/Ethereal_Ambient_Music_Copyright_Free.wav?url'
import scrollUrl from '../assets/scroll.wav?url'
import portalEnterUrl from '../assets/portal_enter.wav?url'
import capsulePickupUrl from '../assets/capsulepickup.wav?url'
import cartoonJumpUrl from '../assets/cartoon-jump-6462.mp3?url'
import logoSvgUrl from '../assets/logo_no_background.svg?url'

// Configuration générale des extensions GSAP et des sélecteurs.
gsap.registerPlugin(SplitText, MotionPathPlugin, ScrollTrigger, DrawSVGPlugin)
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>r.querySelectorAll(s)
const loop=(delay=0,yoyo=false)=>gsap.timeline({repeat:-1,repeatDelay:delay,yoyo})
const scrollOptions=(trigger,options={})=>({trigger,start:'top 85%',end:'bottom 35%',scrub:1,...options})
const revealTitle=t=>gsap.from(SplitText.create(t,{type:'chars'}).chars,{y:35,opacity:0,rotation:8,duration:.6,stagger:.05,ease:'back.out(1.7)'})

// Gestion du son ambiant et des effets sonores.
const ambient=new Audio(ambientUrl)
const effects={
  scroll:new Audio(scrollUrl), portal_enter:new Audio(portalEnterUrl),
  capsulepickup:new Audio(capsulePickupUrl), 'cartoon-jump-6462':new Audio(cartoonJumpUrl),
}
const toggle=$('#sound-toggle'), AP='ambient-position', PE='pending-sound-effect'
ambient.loop=true; ambient.volume=.25; ambient.preload='auto'
Object.values(effects).forEach(a=>{a.volume=.8;a.preload='auto'})
let enabled=localStorage.getItem('sound-enabled')!== 'false', starting=false
const saved=sessionStorage.getItem(AP); let restoring=enabled&&saved!==null
const active=new Map(), stop=a=>{a.pause();a.currentTime=0}

const updateToggle=()=>{
  if(!toggle)return
  toggle.textContent=enabled?'🔊':'🔇'
  toggle.setAttribute('aria-label',enabled?'Désactiver le son':'Activer le son')
  toggle.setAttribute('aria-pressed',String(enabled))
}
const startAmbient=()=>{
  if(!enabled||restoring||!ambient.paused||starting)return
  starting=true
  ambient.play().then(()=>{starting=false}).catch(e=>{
    starting=false
    if(!['NotAllowedError','AbortError'].includes(e.name))console.error("Impossible de lancer l'ambiance sonore.",e)
  })
}
const playSound=(name,position=0)=>{
  const a=effects[name]; if(!a||!enabled)return Promise.resolve(false)
  active.get(name)?.(false); stop(a)
  if(Number.isFinite(position)&&position>0&&position<a.duration)a.currentTime=position
  return new Promise(resolve=>{
    let done=false
    const finish=played=>{if(done)return;done=true;a.removeEventListener('ended',ended);a.removeEventListener('error',failed);if(active.get(name)===finish)active.delete(name);resolve(played)}
    const ended=()=>finish(true), failed=()=>{console.error(`Impossible de charger l'effet sonore « ${name} ».`);finish(false)}
    a.addEventListener('ended',ended,{once:true});a.addEventListener('error',failed,{once:true});active.set(name,finish)
    a.play().catch(e=>{if(!['NotAllowedError','AbortError'].includes(e.name))console.error(`Impossible de jouer l'effet sonore « ${name} ».`,e);finish(false)})
  })
}
updateToggle()
const restore=()=>{
  const position=Number(saved)
  if(Number.isFinite(position)&&ambient.duration)ambient.currentTime=position%ambient.duration
  sessionStorage.removeItem(AP);restoring=false;startAmbient()
}
if(restoring){if(ambient.readyState>=1)restore();else ambient.addEventListener('loadedmetadata',restore,{once:true})}else startAmbient()
document.addEventListener('pointerdown',e=>{if(!toggle?.contains(e.target))startAmbient()},{passive:true})
document.addEventListener('keydown',e=>{if(e.target!==toggle)startAmbient()})
toggle?.addEventListener('click',()=>{
  enabled=!enabled;localStorage.setItem('sound-enabled',String(enabled));updateToggle()
  if(enabled)startAmbient()
  else{stop(ambient);Object.entries(effects).forEach(([name,a])=>{stop(a);active.get(name)?.(false)});sessionStorage.removeItem(AP);sessionStorage.removeItem(PE)}
})
const resume=(name,position)=>{
  playSound(name,position).then(played=>{
    if(played||!enabled){sessionStorage.removeItem(PE);return}
    const retry=()=>{document.removeEventListener('pointerdown',retry);document.removeEventListener('keydown',retry);resume(name,position)}
    document.addEventListener('pointerdown',retry,{once:true});document.addEventListener('keydown',retry,{once:true})
  })
}
const pending=sessionStorage.getItem(PE)
if(pending){
  const[name,position]=pending.split(':')
  if(enabled&&effects[name]){
    const retry=()=>resume(name,Number(position))
    if(effects[name].readyState>=1)retry();else effects[name].addEventListener('loadedmetadata',retry,{once:true})
  }else sessionStorage.removeItem(PE)
}
window.addEventListener('pagehide',()=>{
  if(enabled){
    sessionStorage.setItem(AP,String(ambient.currentTime))
    const effect=Object.entries(effects).find(([,a])=>!a.paused)
    if(effect)sessionStorage.setItem(PE,`${effect[0]}:${effect[1].currentTime}`)
  }else sessionStorage.removeItem(AP)
})
window.addEventListener('play-sound',e=>playSound(e.detail))

// Animation de la galerie avec PhotoSwipe.
const gallery=$('#skyhigh-gallery')
if(gallery){
  gallery.querySelectorAll('a').forEach(link=>{
    const image=$('img',link)
    if(image)link.href=image.src
  })
  new PhotoSwipeLightbox({gallery:'#skyhigh-gallery',children:'a',pswpModule:()=>import('photoswipe')}).init()
}

// Animation d'entrée et flottement du lien ludique.
const ludique=$('#ludique-link')
if(ludique){
  gsap.set(ludique,{opacity:0,y:30,scale:.96})
  gsap.to(ludique,{opacity:1,y:0,scale:1,duration:.9,ease:'back.out(1.5)'})
  ;[['#ludique-orb-one',38,18,3],['#ludique-orb-two',-32,-14,3.6]].forEach(([s,x,y,d])=>gsap.to(s,{x,y,duration:d,repeat:-1,yoyo:true,ease:'sine.inOut'}))
  Object.entries({mouseenter:{y:-6,scale:1.015},mouseleave:{y:0,scale:1}}).forEach(([e,v])=>ludique.addEventListener(e,()=>gsap.to(ludique,{...v,duration:.35,ease:'power2.out'})))
}

// Application du thème clair ou sombre.
const controllers=$$('.theme-controller')
const applyTheme=theme=>{
  const dark=theme==='dark';document.documentElement.setAttribute('data-theme',theme);document.documentElement.style.colorScheme=theme
  controllers.forEach(c=>{c.checked=dark;c.setAttribute('aria-checked',String(dark));c.setAttribute('aria-label',dark?'Activer le thème clair':'Activer le thème sombre')})
}
const savedTheme=localStorage.getItem('site-theme')
applyTheme(savedTheme==='dark'||savedTheme==='light'?savedTheme:(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'))
controllers.forEach(c=>c.addEventListener('change',()=>{const theme=c.checked?'dark':'light';applyTheme(theme);localStorage.setItem('site-theme',theme)}))

// Animation générale des éléments d'énergie et de défilement.
const energy=$$('.energy'), scroll=$$('.scroll')
if(energy.length)loop(0,true).to(energy,{duration:1,opacity:1,stagger:.2}).to(energy,{duration:1,opacity:0,stagger:.2})
if(scroll.length)gsap.timeline({scrollTrigger:{trigger:scroll[0],start:'top bottom',end:'bottom top',scrub:true}}).fromTo(scroll,{y:50,opacity:0},{y:0,opacity:1,duration:1,stagger:.2})

// Animation de la frise chronologique SKYHIGH.
if($('#skyhigh-timeline'))loop(1)
  .set('#timeline-energy',{xPercent:-50,yPercent:-50,scale:0,opacity:0,rotation:-30}).set('#timeline-scroll',{xPercent:-50,y:80,opacity:0})
  .to('#timeline-energy',{scale:1,opacity:1,rotation:0,duration:1,ease:'back.out(1.7)'})
  .to('#timeline-energy',{y:-25,rotation:8,duration:.8,ease:'sine.inOut'}).to('#timeline-scroll',{y:0,opacity:1,duration:.9,ease:'power3.out'},'-=0.25')
  .to('#timeline-energy',{y:10,rotation:-8,duration:.8,ease:'sine.inOut'}).to(['#timeline-energy','#timeline-scroll'],{opacity:0,scale:.9,duration:.7,ease:'power2.in'},'+=0.4')

// Activation des sons au clic ou au clavier sur les scènes interactives.
const soundInteraction=(scene,name)=>{
  const play=()=>playSound(name);scene.addEventListener('click',play)
  scene.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();play()}})
}

// Animation de l'objet énergétique dans la scène de jeu.
const game=$('#game-energy')
if(game){
  soundInteraction(game,'capsulepickup');const item=$('img',game)
  gsap.set(item,{xPercent:-50,yPercent:-50,scale:0,opacity:0})
  loop(.6).to(item,{scale:1,opacity:1,duration:.8,ease:'back.out(1.7)'})
    .to(item,{yPercent:-58,rotation:12,duration:.7,ease:'sine.inOut'}).to(item,{yPercent:-50,rotation:-12,duration:.7,ease:'sine.inOut'})
    .to(item,{yPercent:-50,rotation:0,scale:.85,opacity:0,duration:.7,ease:'power2.in'},'+=0.3')
}

// Animation du défilement réel et sauvegarde du son de transition.
const real=$('#realscroll-timeline')
if(real){
  const link=$('a',real)
  gsap.set(link,{xPercent:-50,yPercent:-50,y:0,x:180,scale:.72,opacity:0,transformOrigin:'center center'})
  loop(.8).to(link,{x:0,y:0,opacity:1,scale:.82,duration:1.2,ease:'power3.out'})
    .to(link,{y:0,scale:.88,duration:.8,ease:'sine.inOut'}).to(link,{x:-180,y:0,scale:.72,opacity:0,duration:1,ease:'power3.in'})
  link.addEventListener('click',e=>{
    if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
    e.preventDefault();if(enabled)sessionStorage.setItem(PE,'scroll:0');location.assign(link.href)
  })
}

// Révélation animée des titres des pages.
$$('.page-title:not(.split-title),.split-title').forEach(revealTitle)

// Déplacement du logo sur son tracé SVG lors du défilement.
const logoMotion=$('#logo-motion-scene')
if(logoMotion){
  const item=$('#logo-motion-item',logoMotion);gsap.set(item,{scale:.75,opacity:0})
  gsap.timeline({scrollTrigger:scrollOptions(logoMotion,{invalidateOnRefresh:true,toggleActions:'play none none reverse'})})
    .to(item,{opacity:1,duration:.15}).to(item,{duration:1,ease:'none',scale:1,motionPath:{path:'#logo-motion-path',align:'#logo-motion-path',alignOrigin:[.5,.5],autoRotate:true}})
    .to(item,{opacity:0,scale:.75,duration:.15})
}

// Chargement, tracé et remplissage du logo SVG.
const logoDraw=$('#logo-draw-scene')
if(logoDraw){
  soundInteraction(logoDraw,'cartoon-jump-6462');const container=$('#logo-draw-container',logoDraw)
  fetch(logoSvgUrl).then(r=>{if(!r.ok)throw Error('Impossible de charger le logo SVG');return r.text()}).then(markup=>{
    container.innerHTML=markup
    const svg=$('svg',container),paths=$$('path',container);if(!svg||!paths.length)return
    svg.setAttribute('class','h-auto w-full');svg.setAttribute('fill','none')
    paths.forEach(p=>{p.setAttribute('fill','none');p.setAttribute('stroke','currentColor');p.setAttribute('stroke-width','1.5');p.setAttribute('stroke-linecap','round');p.setAttribute('stroke-linejoin','round')})
    gsap.set(paths,{drawSVG:'0%'})
    gsap.timeline({scrollTrigger:scrollOptions(logoDraw)}).to(paths,{drawSVG:'100%',duration:1,stagger:.015,ease:'none'}).to(paths,{fill:'currentColor',duration:.35,stagger:.015})
  }).catch(()=>{container.textContent=''})
}
