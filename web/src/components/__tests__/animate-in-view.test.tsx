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
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { AnimateInView } from '../animate-in-view'

type Notify = (entries: { isIntersecting: boolean }[]) => void

function mockViewport(prefersReducedMotion = false) {
  const originalMatchMedia = window.matchMedia
  vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
    ...originalMatchMedia(query),
    matches: prefersReducedMotion,
  }))
  const callbacks = new Map<Element, Notify>()
  const unobserve = vi.fn<(element: Element) => void>()
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(private readonly notify: Notify) {}
      observe(element: Element) {
        callbacks.set(element, this.notify)
      }
      unobserve = unobserve
      disconnect() {}
    }
  )
  return { callbacks, unobserve }
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('AnimateInView', () => {
  it('reveals each section independently the first time it enters the viewport', () => {
    const { callbacks, unobserve } = mockViewport()
    render(
      <>
        <AnimateInView>First section</AnimateInView>
        <AnimateInView>Second section</AnimateInView>
      </>
    )
    const first = screen.getByText('First section')
    const second = screen.getByText('Second section')
    expect(first).toHaveClass('landing-animation-pending')
    expect(second).toHaveClass('landing-animation-pending')

    callbacks.get(first)?.([{ isIntersecting: false }])
    expect(first).toHaveClass('landing-animation-pending')
    callbacks.get(first)?.([{ isIntersecting: true }])
    expect(first).toHaveClass('landing-animate-fade-up')
    expect(first).not.toHaveClass('landing-animation-pending')
    expect(second).toHaveClass('landing-animation-pending')
    expect(unobserve).toHaveBeenCalledWith(first)

    callbacks.get(second)?.([{ isIntersecting: true }])
    expect(second).toHaveClass('landing-animate-fade-up')
    expect(second).not.toHaveClass('landing-animation-pending')
  })

  it('shows a section immediately when keyboard focus enters it before scrolling', async () => {
    const user = userEvent.setup()
    const { unobserve } = mockViewport()
    render(
      <AnimateInView as='section' className='content'>
        <button type='button'>Read more</button>
      </AnimateInView>
    )
    const button = screen.getByRole('button', { name: 'Read more' })
    const section = button.closest('section')
    expect(section).toHaveClass('landing-animation-pending')
    await user.tab()
    expect(button).toHaveFocus()
    expect(section).not.toHaveClass('landing-animation-pending')
    expect(section).not.toHaveClass('landing-animate-fade-up')
    expect(unobserve).toHaveBeenCalledWith(section)
  })

  it('shows content without animation when reduced motion is requested', () => {
    const { callbacks } = mockViewport(true)
    render(<AnimateInView>Visible section</AnimateInView>)
    expect(screen.getByText('Visible section')).not.toHaveClass(
      'landing-animation-pending'
    )
    expect(callbacks.size).toBe(0)
  })

  it('shows content when IntersectionObserver is unavailable', () => {
    mockViewport()
    vi.stubGlobal('IntersectionObserver', undefined)
    render(<AnimateInView>Visible section</AnimateInView>)
    expect(screen.getByText('Visible section')).not.toHaveClass(
      'landing-animation-pending'
    )
  })
})
