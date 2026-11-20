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
import type { TopNavLink } from '@/hooks/use-top-nav-links'
import type { HeaderNavModules } from '@/lib/nav-modules'

export const PORTAL_API_BASE_URL = 'https://tokenland.cc'

export type PortalConfig = {
  enabled: boolean
  membershipURL: string
  telegramURL: string
  wechatGroupQRCode: string
}

/** Public navigation destinations must never execute script or contain credentials. */
export function portalPublicURL(
  value: unknown,
  allowLocalImage = false
): string {
  if (typeof value !== 'string') return ''
  const text = value.trim()
  if (
    !text ||
    [...text].some(
      (character) => character.charCodeAt(0) <= 32 || character === '\\'
    )
  ) {
    return ''
  }
  if (allowLocalImage && text.startsWith('/') && !text.startsWith('//')) {
    return text
  }
  try {
    const url = new URL(text)
    if (
      !['https:', 'http:'].includes(url.protocol) ||
      url.username ||
      url.password
    ) {
      return ''
    }
    return url.href
  } catch {
    return ''
  }
}

export function resolvePortalConfig(value: unknown): PortalConfig {
  const source =
    value && typeof value === 'object' ? (value as Record<string, unknown>) : {}
  const telegramURL = portalPublicURL(source.telegram_url)
  let safeTelegramURL = ''
  if (telegramURL) {
    const url = new URL(telegramURL)
    if (url.protocol === 'https:' && url.hostname === 't.me' && !url.port) {
      safeTelegramURL = telegramURL
    }
  }
  return {
    enabled: source.enabled === true,
    membershipURL: portalPublicURL(source.membership_url),
    telegramURL: safeTelegramURL,
    wechatGroupQRCode: portalPublicURL(source.wechat_group_qrcode, true),
  }
}

export const PORTAL_NAV_ITEMS = [
  { key: 'home', title: 'Portal Home' },
  { key: 'pricing', title: 'Models & Pricing' },
  { key: 'docs', title: 'Integration Guides' },
  { key: 'scenarios', title: 'Use Cases' },
  { key: 'faq', title: 'FAQ' },
  { key: 'membership', title: 'Membership Recharge' },
] as const

type PortalNavKey = (typeof PORTAL_NAV_ITEMS)[number]['key']

export function portalNavigation(
  config: PortalConfig,
  pricing: { enabled: boolean; requiresAuth: boolean },
  docsLink?: string,
  visibility?: Pick<HeaderNavModules, Exclude<PortalNavKey, 'pricing'>>
): TopNavLink[] {
  const documentationURL = portalPublicURL(docsLink)
  const destinations: Record<PortalNavKey, Omit<TopNavLink, 'title'>> = {
    home: { href: '/', hash: 'top' },
    pricing: { href: '/pricing', requiresAuth: pricing.requiresAuth },
    docs: { href: documentationURL || '#', external: true, disabled: !documentationURL },
    scenarios: { href: '/', hash: 'scenarios' },
    faq: { href: '/', hash: 'faq' },
    membership: { href: config.membershipURL || '#', external: true, disabled: !config.membershipURL },
  }

  return PORTAL_NAV_ITEMS.flatMap(({ key, title }) => {
    const enabled = key === 'pricing' ? pricing.enabled : visibility?.[key] !== false
    return enabled ? [{ title, ...destinations[key] }] : []
  })
}
