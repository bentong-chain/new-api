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
import { describe, expect, it } from 'vitest'

import { PortalFAQ } from '../components/portal-faq'

describe('Portal FAQ', () => {
  it('expands a configured question and ignores malformed entries', async () => {
    const user = userEvent.setup()
    render(
      <PortalFAQ
        enabled
        entries={[
          { id: 1, question: 'How do I start?', answer: 'Create an API key.' },
          { id: 2, question: '', answer: '' },
          null,
        ]}
      />
    )
    expect(screen.queryByText('Create an API key.')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'How do I start?' }))
    expect(await screen.findByText('Create an API key.')).toBeVisible()
  })

  it('does not disclose configured answers when the FAQ setting is disabled', () => {
    render(
      <PortalFAQ
        enabled={false}
        entries={[
          { id: 1, question: 'Hidden question', answer: 'Hidden answer' },
        ]}
      />
    )
    expect(screen.queryByText('Hidden question')).not.toBeInTheDocument()
    expect(
      screen.getByText(
        'Questions will be added here soon. You can contact support for help.'
      )
    ).toBeVisible()
  })
})
