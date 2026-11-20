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
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, it } from 'vitest'

import { SettingsPageProvider } from '@/features/system-settings/components/settings-page-context'
import { PortalSettingsSection } from '@/features/system-settings/site/portal-settings-section'
import { api } from '@/lib/api'

import { usePortalConfig } from '../use-portal-config'

const originalAdapter = api.defaults.adapter
afterEach(() => {
  api.defaults.adapter = originalAdapter
  localStorage.clear()
})

function SettingsFixture() {
  const [actions, setActions] = useState<HTMLDivElement | null>(null)
  const config = usePortalConfig()
  return (
    <>
      <div ref={setActions} />
      <p aria-label='Published membership URL'>{config.membershipURL}</p>
      <SettingsPageProvider actionsContainer={actions}>
        <PortalSettingsSection
          defaultValues={{
            portal_setting: {
              enabled: true,
              membership_url: '',
              telegram_url: '',
              wechat_group_qrcode: '',
            },
          }}
        />
      </SettingsPageProvider>
    </>
  )
}

async function renderSettings() {
  let membershipURL = ''
  const updates: { key: string; value: string }[] = []
  api.defaults.adapter = async (config) => {
    let data: unknown = {
      portal: { enabled: true, membership_url: membershipURL },
    }
    if (config.method === 'put' && config.url === '/api/option/') {
      const update = JSON.parse(config.data as string) as {
        key: string
        value: string
      }
      updates.push(update)
      membershipURL = update.value
      data = null
    }
    return {
      data: { success: true, data },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    }
  }
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  client.setQueryData(['status'], {
    portal: { enabled: true, membership_url: '' },
  })
  const root = createRootRoute({ component: SettingsFixture })
  const router = createRouter({
    routeTree: root,
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await router.load()
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
  await screen.findByRole('textbox', { name: 'Membership Recharge URL' })
  return { client, updates }
}

describe('Portal settings', () => {
  it('saves the external membership URL and refreshes the public configuration', async () => {
    const user = userEvent.setup()
    const { client, updates } = await renderSettings()
    await user.type(
      screen.getByRole('textbox', { name: 'Membership Recharge URL' }),
      'https://members.example.com'
    )
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))
    expect(
      await screen.findByText('https://members.example.com/')
    ).toBeVisible()
    expect(updates).toEqual([
      {
        key: 'portal_setting.membership_url',
        value: 'https://members.example.com',
      },
    ])
    client.clear()
  })

  it('rejects a script URL before any settings update is sent', async () => {
    const user = userEvent.setup()
    const { client, updates } = await renderSettings()
    await user.type(
      screen.getByRole('textbox', { name: 'Membership Recharge URL' }),
      'javascript:alert(1)'
    )
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))
    expect(
      await screen.findByText('Enter a valid HTTP(S) URL without credentials.')
    ).toBeVisible()
    expect(updates).toEqual([])
    client.clear()
  })
})
