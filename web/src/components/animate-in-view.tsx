/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
import { useRef, useLayoutEffect, type ReactNode } from 'react'

interface AnimateInViewProps {
  children: ReactNode
  className?: string
  delay?: number
  threshold?: number
  animation?: 'fade-up' | 'fade-in' | 'scale-in' | 'fade-left' | 'fade-right'
  once?: boolean
  as?: 'div' | 'section' | 'li' | 'span'
}

export function AnimateInView(props: AnimateInViewProps) {
  const {
    as: Tag = 'div',
    delay = 0,
    threshold = 0.15,
    animation = 'fade-up',
    once = true,
  } = props

  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver !== 'function') return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return

    const pendingClass = 'landing-animation-pending'
    const animationClass = `landing-animate-${animation}`
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.remove(pendingClass)
          if (!el.contains(document.activeElement)) {
            el.classList.add(animationClass)
          }
          if (once) observer.unobserve(el)
        } else if (!once && !el.contains(document.activeElement)) {
          el.classList.add(pendingClass)
          el.classList.remove(animationClass)
        }
      },
      { threshold, rootMargin: '0px 0px -40px 0px' }
    )
    const onFocus = () => {
      el.classList.remove(pendingClass, animationClass)
      if (once) observer.unobserve(el)
    }

    el.classList.add(pendingClass)
    observer.observe(el)
    el.addEventListener('focusin', onFocus)
    return () => {
      observer.disconnect()
      el.removeEventListener('focusin', onFocus)
      el.classList.remove(pendingClass, animationClass)
    }
  }, [threshold, once, animation])

  return (
    <Tag
      ref={ref as never}
      className={props.className}
      style={{ animationDelay: delay ? `${delay}ms` : undefined }}
    >
      {props.children}
    </Tag>
  )
}
