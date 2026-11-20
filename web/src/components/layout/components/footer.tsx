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
import { Link } from '@tanstack/react-router'
import { Fragment, useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { portalPublicURL } from '@/features/portal/config'
import { useCustomerSupport } from '@/features/portal/support-context'
import { usePortalConfig } from '@/features/portal/use-portal-config'
import { useStatus } from '@/hooks/use-status'
import { useSystemConfig } from '@/hooks/use-system-config'
import { useTopNavLinks } from '@/hooks/use-top-nav-links'
import { cn } from '@/lib/utils'

interface FooterLink {
  text: string
  href: string
  hash?: string
  action?: 'contact'
}

interface FooterColumnProps {
  title: string
  links: FooterLink[]
}

interface FooterProps {
  logo?: string
  name?: string
  columns?: FooterColumnProps[]
  copyright?: string
  className?: string
  portalLanding?: boolean
}

const NEW_API_FOOTER_ATTRIBUTION_KEY = [
  'footer',
  'new' + 'api',
  'projectAttributionSuffix',
].join('.')

function FooterLinkItem(props: { link: FooterLink }) {
  const { t } = useTranslation()
  const isExternal = props.link.href.startsWith('http')
  const label = t(props.link.text)
  const openSupport = useCustomerSupport()
  if (props.link.action === 'contact') {
    if (!openSupport) return null
    return (
      <Button
        type='button'
        variant='link'
        aria-haspopup='dialog'
        className='text-muted-foreground h-auto p-0 text-sm font-normal'
        onClick={openSupport}
      >
        {label}
      </Button>
    )
  }

  if (isExternal) {
    return (
      <a
        href={props.link.href}
        target='_blank'
        rel='noopener noreferrer'
        className='text-muted-foreground hover:text-foreground text-sm transition-colors duration-200'
      >
        {label}
      </a>
    )
  }

  return (
    <Link
      to={props.link.href}
      hash={props.link.hash}
      className='text-muted-foreground hover:text-foreground text-sm transition-colors duration-200'
    >
      {label}
    </Link>
  )
}

// Renders User Agreement / Privacy Policy links inline with the parent's
// copyright row when either is configured in System Settings → Site. Emits
// fragmented siblings so the parent flex container's gap controls spacing.
function LegalLinks(props: { leadingSeparator?: boolean }) {
  const { t } = useTranslation()
  const { status } = useStatus()
  const items: { key: string; label: string; href: string }[] = []
  if (status?.user_agreement_enabled) {
    items.push({
      key: 'user-agreement',
      label: t('User Agreement'),
      href: '/user-agreement',
    })
  }
  if (status?.privacy_policy_enabled) {
    items.push({
      key: 'privacy-policy',
      label: t('Privacy Policy'),
      href: '/privacy-policy',
    })
  }
  if (items.length === 0) {
    return null
  }
  return (
    <>
      {items.map((item, index) => (
        <Fragment key={item.key}>
          {(props.leadingSeparator || index > 0) && (
            <span aria-hidden='true' className='text-muted-foreground/30'>
              ·
            </span>
          )}
          <Link
            to={item.href}
            className='hover:text-foreground transition-colors duration-200'
          >
            {item.label}
          </Link>
        </Fragment>
      ))}
    </>
  )
}

// inline=true returns just the inner span for composition in a parent flex
// row. inline=false wraps in a centered/right-aligned div (default).
function ProjectAttribution(props: { currentYear: number; inline?: boolean }) {
  const { t } = useTranslation()
  const content = (
    <span className='text-muted-foreground/45'>
      &copy; {props.currentYear}{' '}
      <a
        href='https://github.com/QuantumNous/new-api'
        target='_blank'
        rel='noopener noreferrer'
        className='text-foreground/70 hover:text-foreground font-medium transition-colors'
      >
        {t('New API')}
      </a>
      . {t(NEW_API_FOOTER_ATTRIBUTION_KEY)}
    </span>
  )
  if (props.inline) {
    return content
  }
  return (
    <div className='text-muted-foreground/45 text-center text-xs sm:text-right'>
      {content}
    </div>
  )
}

export function Footer(props: FooterProps) {
  const { t } = useTranslation()
  const {
    systemName,
    logo: systemLogo,
    footerHtml,
    demoSiteEnabled,
  } = useSystemConfig()

  const displayLogo = systemLogo || props.logo || '/logo.png'
  const displayName = systemName || props.name || 'New API'
  const isDemoSiteMode = Boolean(demoSiteEnabled)
  const portal = usePortalConfig()
  const { status } = useStatus()
  const navLinks = useTopNavLinks({ ignorePortalVisibility: true })
  const documentationURL = portalPublicURL(status?.docs_link)
  const currentYear = new Date().getFullYear()

  const fallbackColumns = useMemo<FooterColumnProps[]>(
    () => [
      {
        title: t('footer.columns.about.title'),
        links: [
          {
            text: t('footer.columns.about.links.aboutProject'),
            href: 'https://docs.newapi.pro/wiki/project-introduction/',
          },
          {
            text: t('footer.columns.about.links.contact'),
            href: 'https://docs.newapi.pro/support/community-interaction/',
          },
          {
            text: t('footer.columns.about.links.features'),
            href: 'https://docs.newapi.pro/wiki/features-introduction/',
          },
        ],
      },
      {
        title: t('footer.columns.docs.title'),
        links: [
          {
            text: t('footer.columns.docs.links.quickStart'),
            href: 'https://docs.newapi.pro/getting-started/',
          },
          {
            text: t('footer.columns.docs.links.installation'),
            href: 'https://docs.newapi.pro/installation/',
          },
          {
            text: t('footer.columns.docs.links.apiDocs'),
            href: 'https://docs.newapi.pro/api/',
          },
        ],
      },
      {
        title: t('footer.columns.related.title'),
        links: [
          {
            text: t('footer.columns.related.links.oneApi'),
            href: 'https://github.com/songquanpeng/one-api',
          },
          {
            text: t('footer.columns.related.links.midjourney'),
            href: 'https://github.com/novicezk/midjourney-proxy',
          },
          {
            text: t('footer.columns.related.links.newApiKeyTool'),
            href: 'https://github.com/Calcium-Ion/new-api-key-tool',
          },
        ],
      },
    ],
    [t]
  )

  const portalColumns: FooterColumnProps[] = [
    {
      title: 'Products',
      links: [
        ...(props.portalLanding
          ? [{ text: 'Models & Prices', href: '/', hash: 'models' }]
          : navLinks
              .filter((link) => link.href === '/pricing')
              .map((link) => ({ text: 'Models & Pricing', href: link.href }))),
        { text: 'Use Cases', href: '/', hash: 'scenarios' },
      ],
    },
    {
      title: 'Developers',
      links: [
        ...(documentationURL
          ? [{ text: 'Integration Guides', href: documentationURL }]
          : []),
        { text: 'FAQ', href: '/', hash: 'faq' },
      ],
    },
    {
      title: 'About',
      links: [
        { text: 'About Us', href: '/about' },
        ...(props.portalLanding || status?.user_agreement_enabled
          ? [
              {
                text: props.portalLanding
                  ? 'Terms of Service'
                  : 'User Agreement',
                href: '/user-agreement',
              },
            ]
          : []),
        ...(props.portalLanding || status?.privacy_policy_enabled
          ? [{ text: 'Privacy Policy', href: '/privacy-policy' }]
          : []),
        { text: 'Contact Us', href: '#', action: 'contact' },
      ],
    },
  ]
  const displayColumns =
    props.columns ?? (portal.enabled ? portalColumns : fallbackColumns)

  if (footerHtml) {
    return (
      <footer
        className={cn(
          'border-border/40 relative z-10 border-t',
          props.className
        )}
      >
        <div className='mx-auto w-full max-w-6xl px-6 py-5'>
          <div className='bg-muted/20 border-border/50 flex flex-col items-center justify-between gap-4 rounded-2xl border px-4 py-4 backdrop-blur-sm sm:flex-row sm:px-5'>
            <div
              className='custom-footer text-muted-foreground min-w-0 text-center text-sm sm:text-left'
              dangerouslySetInnerHTML={{ __html: footerHtml }}
            />
            <div className='border-border/60 text-muted-foreground/45 flex w-full flex-wrap items-center justify-center gap-x-3 gap-y-1 border-t pt-4 text-xs sm:w-auto sm:justify-end sm:border-t-0 sm:border-l sm:pt-0 sm:pl-5'>
              <LegalLinks />
              <ProjectAttribution currentYear={currentYear} inline />
            </div>
          </div>
        </div>
      </footer>
    )
  }

  return (
    <footer
      className={cn(
        'border-border/40 relative z-10 border-t',
        props.portalLanding && 'tl-footer',
        props.className
      )}
    >
      <div
        className={
          props.portalLanding
            ? 'tl-wrap'
            : 'mx-auto max-w-6xl px-6 py-12 md:py-16'
        }
      >
        <div
          className={
            props.portalLanding
              ? 'tl-footer-top'
              : 'flex flex-col justify-between gap-10 md:flex-row md:gap-16'
          }
        >
          {/* Brand column */}
          <div className='tl-footer-brand shrink-0'>
            <Link
              to='/'
              hash={props.portalLanding ? 'top' : undefined}
              aria-label={props.portalLanding ? displayName : undefined}
              className='tl-wordmark group flex items-center gap-2.5'
            >
              <img
                src={displayLogo}
                alt={props.portalLanding ? '' : displayName}
                className='tl-brand-logo size-7 rounded-lg object-contain'
              />
              <span className='text-sm font-semibold tracking-tight'>
                {props.portalLanding && displayName === 'Token Land' ? (
                  <>
                    Token <b>Land</b>
                  </>
                ) : (
                  displayName
                )}
              </span>
            </Link>
            {props.portalLanding ? (
              <>
                <p>{t('Make AI integration simpler.')}</p>
                <p className='tl-footer-brand-note'>
                  {t('Connect your ideas to more possibilities.')}
                </p>
              </>
            ) : (
              <p className='text-muted-foreground/60 mt-3 max-w-[200px] text-xs leading-relaxed'>
                {portal.enabled
                  ? t('One account. Access leading AI models.')
                  : t('Powerful API Management Platform')}
              </p>
            )}
          </div>

          {/* Links columns */}
          {(isDemoSiteMode || portal.enabled || props.columns) && (
            <div
              className={
                props.portalLanding
                  ? 'tl-footer-links'
                  : 'grid grid-cols-3 gap-8 md:gap-16'
              }
            >
              {displayColumns.map((column) => (
                <div key={column.title}>
                  {props.portalLanding ? (
                    <strong>{t(column.title)}</strong>
                  ) : (
                    <p className='text-muted-foreground/50 mb-3 text-xs font-medium tracking-wider uppercase'>
                      {t(column.title)}
                    </p>
                  )}
                  <ul
                    className={
                      props.portalLanding ? 'tl-footer-list' : 'space-y-2.5'
                    }
                  >
                    {column.links.map((link) => (
                      <li key={link.href + (link.hash ?? '') + link.text}>
                        <FooterLinkItem link={link} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Copyright + optional legal links inline on the left, project
            attribution on the right; wraps on narrow screens. */}
        <div
          className={
            props.portalLanding
              ? 'tl-footer-bottom'
              : 'border-border/30 mt-12 flex flex-col items-center justify-between gap-x-3 gap-y-2 border-t pt-6 sm:flex-row'
          }
        >
          {props.portalLanding ? (
            <span>
              &copy; {currentYear} {displayName}
            </span>
          ) : (
            <div className='text-muted-foreground/40 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs sm:justify-start'>
              <span>
                &copy; {currentYear} {displayName}.{' '}
                {props.copyright ?? t('footer.defaultCopyright')}
              </span>
              <LegalLinks leadingSeparator />
            </div>
          )}
          <ProjectAttribution
            currentYear={currentYear}
            inline={props.portalLanding}
          />
        </div>
      </div>
    </footer>
  )
}
