import { gsap } from 'gsap'
import { ready } from './field'

/** What moves with the scroll in the commits section. */
export function commitsStory() {
  // after the projects: the commits sort into the kinds of work, then gather into the monogram
  ready.then((field) => {
    const section = document.querySelector<HTMLElement>('#commits')!
    const q = gsap.utils.selector(section)
    gsap.timeline({ defaults: { ease: 'power2.inOut' }, scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.5, invalidateOnRefresh: true } })
      .to(field.state, { morph: 1, duration: 26, ease: 'none' }, 8)
      .fromTo(q('.groups li'), { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 8, stagger: 2 }, 28)
      .to(q('.head, .groups li'), { autoAlpha: 0, y: -40, duration: 7 }, 58)
      .to(field.state, { morph: 2, duration: 24, ease: 'none' }, 60)
      .fromTo(q('.finale'), { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 9 }, 81)
      .to({}, { duration: 10 }, 90)
  })
}
