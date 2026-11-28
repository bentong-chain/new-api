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
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createInstance } from 'i18next'
import { I18nextProvider } from 'react-i18next'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { resources } from '@/i18n/config'
import { api } from '@/lib/api'
import { mapStatusDataToConfig, STATUS_QUERY_KEY } from '@/lib/status-query'
import { useSystemConfigStore } from '@/stores/system-config-store'

import { Pricing } from '..'
import { ModelDetails } from '../components/model-details'

vi.mock('@visactor/react-vchart', () => ({ VChart: () => null }))

const originalAdapter = api.defaults.adapter
afterEach(() => {
  api.defaults.adapter = originalAdapter
  useSystemConfigStore.setState(useSystemConfigStore.getInitialState())
  localStorage.clear()
})

async function renderPricing(
  options: {
    path?: string
    portalEnabled?: boolean
    failFirstRequest?: boolean
    exampleApiBaseUrl?: string
  } = {}
) {
  const status = {
    system_name: 'Token Land',
    server_address: 'http://localhost:3000',
    portal: { enabled: options.portalEnabled ?? true },
  }
  const system = useSystemConfigStore.getState()
  system.setConfig(mapStatusDataToConfig(status))
  system.setLoading(false)

  let failNext = options.failFirstRequest === true
  api.defaults.adapter = async (config) => {
    let data: unknown = { success: true, data: '' }
    if (config.url === '/api/status') {
      data = { success: true, data: status }
    } else if (config.url === '/api/pricing') {
      data = failNext
        ? { success: false, message: 'Pricing request failed' }
        : {
            success: true,
            data: [
              {
                model_name: 'sample-chat',
                description: 'Model description from the catalog',
                quota_type: 0,
                model_ratio: 1,
                completion_ratio: 1,
                enable_groups: ['default'],
                supported_endpoint_types: ['openai'],
                example_api_base_url: options.exampleApiBaseUrl,
              },
            ],
            vendors: [],
            supported_endpoint: { openai: { path: '/v1/chat/completions' } },
          }
      failNext = false
    }
    return { data, status: 200, statusText: 'OK', headers: {}, config }
  }

  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  })
  queryClient.setQueryData(STATUS_QUERY_KEY, status)
  const root = createRootRoute()
  const pricing = createRoute({
    getParentRoute: () => root,
    path: '/pricing/',
    component: Pricing,
  })
  const details = createRoute({
    getParentRoute: () => root,
    path: '/pricing/$modelId/',
    component: ModelDetails,
  })
  const router = createRouter({
    routeTree: root.addChildren([pricing, details]),
    history: createMemoryHistory({
      initialEntries: [options.path ?? '/pricing'],
    }),
  })
  await router.load()

  const i18n = createInstance()
  await i18n.init({ resources, lng: 'en', fallbackLng: 'en' })
  render(
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={i18n}>
        <RouterProvider router={router} />
      </I18nextProvider>
    </QueryClientProvider>
  )
  return { i18n }
}

describe('Model pricing pages', () => {
  it.each(['/pricing', '/pricing/', '/pricing/sample-chat'])(
    'marks only the pricing menu as current on %s',
    async (path) => {
      const user = userEvent.setup()
      await renderPricing({ path })
      const pricing = await screen.findByRole('link', {
        name: 'Models & Pricing',
      })
      expect(pricing).toHaveAttribute('aria-current', 'page')

      const toggle = screen.getByRole('button', {
        name: 'Toggle navigation menu',
      })
      await user.click(toggle)
      expect(toggle).toHaveAttribute('aria-expanded', 'true')
      const links = screen.getAllByRole('link', { name: 'Models & Pricing' })
      expect(links).toHaveLength(2)
      for (const link of links) {
        expect(link).toHaveAttribute('aria-current', 'page')
      }
      for (const link of screen.getAllByRole('link', { name: 'Home' })) {
        expect(link).not.toHaveAttribute('aria-current')
      }
    }
  )

  it('uses the public Token Land URL in model API examples with a localhost backend', async () => {
    const user = userEvent.setup()
    await renderPricing({ path: '/pricing/sample-chat' })
    await user.click(await screen.findByRole('tab', { name: 'API' }))
    const panel = await screen.findByRole('tabpanel', { name: 'API' })
    await waitFor(() =>
      expect(panel).toHaveTextContent(
        'https://tokenland.cc/v1/chat/completions'
      )
    )
    expect(panel).not.toHaveTextContent('http://localhost:3000')
  })

  it('uses the model example base URL in each code sample language', async () => {
    const user = userEvent.setup()
    await renderPricing({
      path: '/pricing/sample-chat',
      exampleApiBaseUrl: 'https://api.opc365.online/proxy',
    })
    await user.click(await screen.findByRole('tab', { name: 'API' }))
    const panel = await screen.findByRole('tabpanel', { name: 'API' })
    expect(panel).toHaveTextContent(
      'https://api.opc365.online/proxy/v1/chat/completions'
    )
    for (const language of ['Python', 'TypeScript', 'JavaScript']) {
      await user.click(within(panel).getByRole('tab', { name: language }))
      expect(panel).toHaveTextContent('https://api.opc365.online/proxy/v1')
    }
  })

  it.each([
    {
      exampleApiBaseUrl: 'https://api.opc365.online/proxy',
      expectedUrl: 'https://api.opc365.online/proxy/v1',
    },
    {
      exampleApiBaseUrl: undefined,
      expectedUrl: 'https://tokenland.cc/v1',
    },
  ])(
    'shows and copies $expectedUrl in the API example tab',
    async ({ exampleApiBaseUrl, expectedUrl }) => {
      const user = userEvent.setup()
      await renderPricing({ path: '/pricing/sample-chat', exampleApiBaseUrl })
      await user.click(await screen.findByRole('tab', { name: 'API' }))
      const panel = within(await screen.findByRole('tabpanel', { name: 'API' }))
      const apiTab = panel.getByRole('tab', { name: 'API' })
      await user.click(apiTab)
      expect(apiTab).toHaveAttribute('aria-selected', 'true')
      expect(panel.getByText(expectedUrl, { exact: true })).toBeVisible()
      await user.click(panel.getByRole('button', { name: 'Copy URL' }))
      expect(await navigator.clipboard.readText()).toBe(expectedUrl)
    }
  )

  it('omits request limits from model API details', async () => {
    const user = userEvent.setup()
    await renderPricing({ path: '/pricing/sample-chat' })
    await user.click(await screen.findByRole('tab', { name: 'API' }))

    const panel = await screen.findByRole('tabpanel', { name: 'API' })
    expect(
      within(panel).getByRole('heading', { name: 'Code samples' })
    ).toBeVisible()
    expect(
      within(panel).queryByRole('heading', { name: 'Rate limits' })
    ).not.toBeInTheDocument()
    expect(
      within(panel).queryByRole('columnheader', { name: /^(RPM|TPM|RPD)$/ })
    ).not.toBeInTheDocument()
  })

  it('uses the portal layout and translates the pricing heading without changing catalog descriptions', async () => {
    const { i18n } = await renderPricing()
    const main = await screen.findByRole('main', { name: 'Models & Pricing' })
    expect(
      within(main).getByRole('textbox', { name: 'Search models' })
    ).toBeVisible()
    const footer = screen.getByRole('contentinfo')
    expect(
      within(footer).getByRole('button', { name: 'Contact Us' })
    ).toBeVisible()

    await act(async () => i18n.changeLanguage('zhCN'))
    expect(
      within(main).getByRole('heading', { name: '模型与定价', level: 1 })
    ).toBeVisible()
    expect(
      await within(main).findByText('Model description from the catalog')
    ).toBeVisible()
  })

  it('offers a retry when the pricing request fails and shows the catalog on recovery', async () => {
    const user = userEvent.setup()
    await renderPricing({ failFirstRequest: true })
    expect(await screen.findByText('Could not load models.')).toBeVisible()

    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(
      await screen.findByText('Model description from the catalog')
    ).toBeVisible()
    expect(screen.queryByText('Could not load models.')).not.toBeInTheDocument()
  })

  it('reports a missing model only after the details page has loaded the catalog', async () => {
    const user = userEvent.setup()
    await renderPricing({
      path: '/pricing/missing-model',
      failFirstRequest: true,
    })
    expect(await screen.findByText('Could not load models.')).toBeVisible()
    expect(
      screen.queryByRole('heading', { name: 'Model not found' })
    ).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(
      await screen.findByRole('heading', { name: 'Model not found' })
    ).toBeVisible()
    expect(screen.getByRole('button', { name: 'Back to Models' })).toBeVisible()
  })

  it('keeps the default model catalog heading when the portal is disabled', async () => {
    await renderPricing({ portalEnabled: false })
    expect(
      await screen.findByRole('main', { name: 'Model Square' })
    ).toBeVisible()
  })
})
