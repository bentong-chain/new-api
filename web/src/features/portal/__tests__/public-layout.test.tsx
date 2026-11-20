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
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createInstance } from 'i18next'
import { I18nextProvider } from 'react-i18next'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { Home } from '@/features/home'
import { resources } from '@/i18n/config'
import { api } from '@/lib/api'
import { ROLE } from '@/lib/roles'
import { mapStatusDataToConfig, STATUS_QUERY_KEY } from '@/lib/status-query'
import { useAuthStore } from '@/stores/auth-store'
import { useSystemConfigStore } from '@/stores/system-config-store'

vi.mock('@/features/home/components', () => ({
  CTA: () => null,
  Features: () => null,
  Hero: () => null,
  HowItWorks: () => null,
  Stats: () => null,
}))

vi.mock('@/features/pricing/components/model-card', () => ({
  ModelCard: () => null,
}))

const originalAdapter = api.defaults.adapter
afterEach(() => {
  api.defaults.adapter = originalAdapter
  useAuthStore.getState().auth.reset()
  useSystemConfigStore.setState(useSystemConfigStore.getInitialState())
  localStorage.clear()
})

describe('Public portal layout', () => {
  it.each([null, ROLE.ADMIN])(
    'renders the portal without a version control in the header for role %s',
    async (role) => {
      const user = userEvent.setup()
      if (role === ROLE.ADMIN) {
        useAuthStore.getState().auth.setUser({ id: 1, username: 'admin', role })
      }
      const status = {
        system_name: 'Token Land',
        docs_link: 'https://docs.example.com/start',
        version: 'v1.0.0',
        logo: '',
        demo_site_enabled: false,
        faq_enabled: true,
        portal: {
          enabled: true,
          membership_url: 'https://members.example.com',
        },
        HeaderNavModules: JSON.stringify({
          pricing: { enabled: true, requireAuth: false },
        }),
      }
      api.defaults.adapter = async (config) => ({
        data: {
          success: true,
          data: config.url === '/api/status' ? status : '',
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      })
      const client = new QueryClient({
        defaultOptions: { queries: { retry: false } },
      })
      client.setQueryData(STATUS_QUERY_KEY, status)
      const system = useSystemConfigStore.getState()
      system.setConfig(mapStatusDataToConfig(status))
      system.setLoading(false)
      const root = createRootRoute({ component: Home })
      const router = createRouter({
        routeTree: root,
        history: createMemoryHistory({ initialEntries: ['/'] }),
      })
      await router.load()
      const i18n = createInstance()
      await i18n.init({
        resources,
        lng: 'en',
        fallbackLng: 'en',
        load: 'currentOnly',
      })
      render(
        <QueryClientProvider client={client}>
          <I18nextProvider i18n={i18n}>
            <RouterProvider router={router} />
          </I18nextProvider>
        </QueryClientProvider>
      )
      const footer = await screen.findByRole('contentinfo')
      const header = screen.getByRole('banner')
      expect(
        await within(header).findByRole('link', { name: 'Token Land' })
      ).toBeVisible()
      expect(
        within(header).queryByRole('button', {
          name: /System updates, current version/i,
        })
      ).not.toBeInTheDocument()
      expect(
        screen.getByRole('heading', {
          level: 1,
          name: /One account.*leading AI models/,
        })
      ).toBeVisible()
      expect(
        screen.getByRole('button', { name: 'Who is Token Land for?' })
      ).toBeVisible()
      expect(
        screen.getByRole('tab', { name: 'Chat Completions' })
      ).toHaveAttribute('aria-selected', 'true')
      const chatPanel = screen.getByRole('tabpanel')
      expect(chatPanel).toHaveTextContent('/v1/chat/completions')
      expect(chatPanel).toHaveTextContent('"model": "deepseek-v4.1-flash-1017"')
      expect(chatPanel).toHaveTextContent('"messages"')
      await user.click(screen.getByRole('tab', { name: 'Responses' }))
      const responsesPanel = screen.getByRole('tabpanel')
      expect(responsesPanel).toHaveTextContent(
        'https://tokenland.cc/v1/responses'
      )
      expect(responsesPanel).toHaveTextContent('"model": "deepseek-v4-pro"')
      expect(responsesPanel).toHaveTextContent('"input": "Say hello."')
      expect(responsesPanel).toHaveTextContent('"output_text"')
      await user.click(
        within(responsesPanel).getByRole('button', { name: 'Copy request' })
      )
      const copiedRequest = await navigator.clipboard.readText()
      expect(copiedRequest).toContain('"model": "deepseek-v4-pro"')
      expect(copiedRequest).toContain('"input": "Say hello."')
      expect(copiedRequest).toContain('Authorization: Bearer $TOKENLAND_API_KEY')
      expect(
        screen.getByRole('link', { name: 'Get started with Token Land' })
      ).toHaveAttribute('href', role === ROLE.ADMIN ? '/keys' : '/sign-up')
      const footerLinks = within(footer)
      const docsLinks = [
        within(header).getByRole('link', { name: 'Integration Guides' }),
        footerLinks.getByRole('link', { name: 'Integration Guides' }),
        ...screen.getAllByRole('link', { name: /View integration docs/ }),
      ]
      for (const link of docsLinks) {
        expect(link).toHaveAttribute('href', status.docs_link)
        expect(link).toHaveAttribute('target', '_blank')
        expect(link).toHaveAttribute('rel', 'noopener noreferrer')
      }
      expect(
        footerLinks.getByRole('link', { name: 'Token Land' })
      ).toHaveAttribute('href', '/#top')
      expect(
        footerLinks.getByRole('link', { name: 'Models & Prices' })
      ).toHaveAttribute('href', '/#models')
      expect(
        footerLinks.getByRole('link', { name: 'Terms of Service' })
      ).toHaveAttribute('href', '/user-agreement')
      expect(
        footerLinks.getByRole('link', { name: 'Privacy Policy' })
      ).toHaveAttribute('href', '/privacy-policy')
      expect(footerLinks.getByText(/^© [0-9]{4} Token Land$/)).toBeVisible()
      if (role === null) {
        await act(async () => i18n.changeLanguage('zhCN'))
        expect(footerLinks.getByText('让 AI 接入更简单。')).toBeVisible()
        expect(
          footerLinks.getByText('为你的想法，连接更多可能。')
        ).toBeVisible()
        expect(
          footerLinks.getByRole('link', { name: '服务条款' })
        ).toBeVisible()
        expect(
          screen.getByRole('heading', { name: '好用的模型，也要选得明白。' })
        ).toBeVisible()
        expect(
          within(header).getByRole('link', { name: '模型与定价' })
        ).toBeVisible()

        await act(async () => i18n.changeLanguage('fr'))
        expect(
          screen.getByRole('heading', { name: 'Exemples d’API' })
        ).toBeVisible()
        expect(
          screen.getByRole('tab', { selected: true })
        ).toHaveAttribute('aria-selected', 'true')
        for (const label of [
          'Your next AI journey starts here',
          'Find your model',
          'One gateway. Multiple protocols.',
          'From zero to your first request',
          'Fits into your workflow',
          'Built around your ideas',
          'Good questions',
        ]) {
          expect(screen.getByText(label)).toBeVisible()
        }
        await act(async () => i18n.changeLanguage('en'))
      }
      expect(within(footer).getByText('Products')).toBeVisible()
      expect(
        within(footer).getByRole('link', { name: 'New API' })
      ).toHaveAttribute('href', 'https://github.com/QuantumNous/new-api')
      await waitFor(() =>
        expect(
          screen.getAllByRole('link', { name: 'Membership Recharge' })[0]
        ).toHaveAttribute('href', 'https://members.example.com/')
      )
      expect(
        screen.getAllByRole('link', { name: 'Membership Recharge' })[0]
      ).toHaveAttribute('target', '_blank')
      await user.click(
        within(footer).getByRole('button', { name: 'Contact Us' })
      )
      expect(
        screen.getByRole('dialog', { name: 'How can we help?' })
      ).toBeVisible()
      client.clear()
    }
  )
})
