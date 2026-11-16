import { useEffect } from 'react'

/** Revela elementos `.reveal` quando entram na tela (só opacity/transform, via CSS). */
export function useReveal(): void {
  useEffect(() => {
    const alvos = document.querySelectorAll<HTMLElement>('.reveal')
    if (!('IntersectionObserver' in window)) {
      alvos.forEach((el) => el.classList.add('is-visible'))
      return
    }
    const obs = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible')
            obs.unobserve(e.target)
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    )
    alvos.forEach((el) => obs.observe(el))
    return () => obs.disconnect()
  }, [])
}
