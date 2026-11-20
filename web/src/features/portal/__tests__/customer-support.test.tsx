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
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { Button } from '@/components/ui/button'

import { CustomerSupportProvider } from '../components/customer-support'
import { resolvePortalConfig } from '../config'
import { useCustomerSupport } from '../support-context'

function FooterContactFixture() {
  const openSupport = useCustomerSupport()
  return <Button onClick={openSupport}>Contact Us</Button>
}

describe('Customer support', () => {
  it('opens from the floating button, shows missing-contact states, and closes with Escape', async () => {
    const user = userEvent.setup()
    render(
      <CustomerSupportProvider config={resolvePortalConfig({ enabled: true })}>
        <FooterContactFixture />
      </CustomerSupportProvider>
    )
    const launcher = screen.getByRole('button', { name: 'Contact Support' })
    expect(launcher).toHaveAttribute('aria-expanded', 'false')
    await user.click(launcher)
    expect(
      screen.getByRole('dialog', { name: 'How can we help?' })
    ).toBeVisible()
    expect(
      screen.getByText('Telegram contact details will be available soon.')
    ).toBeVisible()
    expect(
      screen.getByText('WeChat group QR code will be available soon.')
    ).toBeVisible()
    await user.keyboard('{Escape}')
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    )
    expect(launcher).toHaveAttribute('aria-expanded', 'false')
  })

  it('opens the same support dialog from the footer and renders the configured channels', async () => {
    const user = userEvent.setup()
    render(
      <CustomerSupportProvider
        config={resolvePortalConfig({
          enabled: true,
          telegram_url: 'https://t.me/support',
          wechat_group_qrcode: '/images/group.png',
        })}
      >
        <FooterContactFixture />
      </CustomerSupportProvider>
    )
    await user.click(screen.getByRole('button', { name: 'Contact Us' }))
    expect(screen.getAllByRole('dialog')).toHaveLength(1)
    const telegram = screen.getByRole('link', { name: 'Contact on Telegram' })
    expect(telegram).toHaveAttribute('href', 'https://t.me/support')
    expect(telegram).toHaveAttribute('target', '_blank')
    expect(telegram).toHaveAttribute('rel', 'noopener noreferrer')
    expect(
      screen.getByRole('img', { name: 'WeChat group QR code' })
    ).toHaveAttribute('src', '/images/group.png')
    await user.click(screen.getAllByRole('button', { name: 'Close' })[0])
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    )
  })

  it('replaces a failed QR image with help text and retries after its configured URL changes', async () => {
    const user = userEvent.setup()
    const view = render(
      <CustomerSupportProvider
        config={resolvePortalConfig({
          enabled: true,
          wechat_group_qrcode: '/old.png',
        })}
      >
        Content
      </CustomerSupportProvider>
    )
    await user.click(screen.getByRole('button', { name: 'Contact Support' }))
    fireEvent.error(screen.getByRole('img', { name: 'WeChat group QR code' }))
    expect(
      screen.getByText(
        'Unable to load the QR code. Please contact us on Telegram.'
      )
    ).toBeVisible()
    view.rerender(
      <CustomerSupportProvider
        config={resolvePortalConfig({
          enabled: true,
          wechat_group_qrcode: '/new.png',
        })}
      >
        Content
      </CustomerSupportProvider>
    )
    expect(
      screen.getByRole('img', { name: 'WeChat group QR code' })
    ).toHaveAttribute('src', '/new.png')
  })

  it('preserves page content and hides support when portal mode is disabled', () => {
    render(
      <CustomerSupportProvider config={resolvePortalConfig({ enabled: false })}>
        <p>Existing page</p>
      </CustomerSupportProvider>
    )
    expect(screen.getByText('Existing page')).toBeVisible()
    expect(
      screen.queryByRole('button', { name: 'Contact Support' })
    ).not.toBeInTheDocument()
  })
})
