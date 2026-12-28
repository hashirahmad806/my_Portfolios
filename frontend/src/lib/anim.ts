import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { commitsStory } from './story'

// One set of rules for the whole page. Only position, size and clipping change, never opacity,
// so text is readable at every moment.

/** Things that rise into place, one after another when several arrive together. */
const RISE = [
  '.rise', '#services li', '#agent .fig', '#agent .out', '#journey .line li', '#journey .facts', '#journey .cv',
  '#journal .cards li', '#how li', '#certs .list:not(details .list) .item', '#book', '#contact .mailrow',
  '#contact .side', '#contact form', '#work .all', 'footer .cols > *',
].join(',')

/** Only what is still below the screen is moved; nothing the visitor already sees may jump. */
const below = (el: Element) => el.getBoundingClientRect().top > innerHeight

export function animate() {
  gsap.registerPlugin(ScrollTrigger)

  const waiting = gsap.utils.toArray<HTMLElement>(RISE).filter(below)
  gsap.set(waiting, { y: 56 })
  ScrollTrigger.batch(waiting, {
    start: 'top 92%',
    once: true,
    onEnter: (arrived) => gsap.to(arrived, { y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.09, clearProps: 'transform' }),
  })

  // projects: the picture is uncovered and settles, then the words follow line by line.
  // The card itself is left alone, because it already sticks and sinks back.
  for (const card of gsap.utils.toArray<HTMLElement>('#work .case').filter(below)) {
    const play = gsap.timeline({ scrollTrigger: { trigger: card, start: 'top 80%', once: true }, defaults: { ease: 'power3.out' } })
    const frame = card.querySelector('.frame')
    if (frame) {
      play.fromTo(frame, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, clearProps: 'clipPath' }, 0)
        .from(frame.querySelector('img'), { scale: 1.18, duration: 1.4, clearProps: 'transform' }, 0)
    }
    play.from(card.querySelectorAll('.text > *'), { y: 36, duration: 0.8, stagger: 0.08, clearProps: 'transform' }, 0.15)
  }

  // the journey's line is drawn by the scroll itself
  for (const step of gsap.utils.toArray<HTMLElement>('#journey .line li')) {
    gsap.fromTo(step, { '--draw': 0 }, { '--draw': 1, ease: 'none', scrollTrigger: { trigger: step, start: 'top 85%', end: 'top 45%', scrub: true } })
  }

  // wide screens only: leaving the first screen, the words and the console part at different speeds
  gsap.matchMedia().add('(min-width: 881px)', () => {
    const leaving = { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true }
    gsap.to('#hero .words', { y: -64, ease: 'none', scrollTrigger: leaving })
    gsap.to('#hero .desk', { y: 56, ease: 'none', scrollTrigger: leaving })
  })

  commitsStory()

  // the page grows and shrinks (certificates, the demo, late pictures): measure again when it does
  let again = 0
  new ResizeObserver(() => {
    clearTimeout(again)
    again = window.setTimeout(() => ScrollTrigger.refresh(), 200)
  }).observe(document.body)

  document.documentElement.classList.add('anim')
  return ScrollTrigger
}
