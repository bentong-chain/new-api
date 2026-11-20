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
import { describe, expect, it } from 'vitest'

import {
  portalNavigation,
  portalPublicURL,
  resolvePortalConfig,
} from '../config'

describe('Portal configuration', () => {
  it('keeps the existing site behavior when portal configuration is absent', () => {
    expect(resolvePortalConfig(undefined)).toEqual({
      enabled: false,
      membershipURL: '',
      telegramURL: '',
      wechatGroupQRCode: '',
    })
  })

  it.each([
    'javascript:alert(1)',
    'data:text/html,test',
    '//example.com',
    'https://user:secret@example.com',
    'https://example.com\\@evil.com',
    'file:///C:/image.png',
  ])('rejects unsafe public destination %s', (value) => {
    expect(portalPublicURL(value)).toBe('')
  })

  it('accepts a local QR image but rejects protocol-relative images', () => {
    expect(portalPublicURL('/images/group.png', true)).toBe('/images/group.png')
    expect(portalPublicURL('//example.com/group.png', true)).toBe('')
  })

  it.each([
    'https://example.com/support',
    'http://t.me/support',
    'https://t.me.evil.com/support',
    'https://t.me:8443/support',
  ])('does not expose a non-Telegram contact %s', (url) => {
    expect(resolvePortalConfig({ telegram_url: url }).telegramURL).toBe('')
  })

  it('links the integration guides and membership entries to their configured external pages', () => {
    const config = resolvePortalConfig({
      enabled: true,
      membership_url: 'https://members.example.com',
      telegram_url: 'https://t.me/support',
    })
    expect(
      portalNavigation(
        config,
        { enabled: true, requiresAuth: false },
        'https://docs.example.com/start'
      )
    ).toEqual([
      { title: 'Portal Home', href: '/', hash: 'top' },
      { title: 'Models & Pricing', href: '/pricing', requiresAuth: false },
      {
        title: 'Integration Guides',
        href: 'https://docs.example.com/start',
        external: true,
        disabled: false,
      },
      { title: 'Use Cases', href: '/', hash: 'scenarios' },
      { title: 'FAQ', href: '/', hash: 'faq' },
      {
        title: 'Membership Recharge',
        href: 'https://members.example.com/',
        external: true,
        disabled: false,
      },
    ])
  })

  it.each([undefined, 'javascript:alert(1)'])(
    'disables the guides link when the documentation URL is unavailable: %s',
    (docsLink) => {
      const links = portalNavigation(
        resolvePortalConfig({ enabled: true }),
        { enabled: true, requiresAuth: false },
        docsLink
      )
      expect(links.find((link) => link.title === 'Integration Guides')).toEqual(
        {
          title: 'Integration Guides',
          href: '#',
          external: true,
          disabled: true,
        }
      )
    }
  )

  it('retains the pricing authentication requirement and disables an unconfigured external link', () => {
    const config = resolvePortalConfig({ enabled: true })
    const links = portalNavigation(config, {
      enabled: true,
      requiresAuth: true,
    })
    expect(links.find((link) => link.href === '/pricing')?.requiresAuth).toBe(
      true
    )
    expect(links.at(-1)).toMatchObject({ disabled: true, external: true })
    expect(
      portalNavigation(config, { enabled: false, requiresAuth: false }).some(
        (link) => link.href === '/pricing'
      )
    ).toBe(false)
  })
})
