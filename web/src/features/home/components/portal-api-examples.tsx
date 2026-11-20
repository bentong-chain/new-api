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
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { AnimateInView } from '@/components/animate-in-view'
import { CopyButton } from '@/components/copy-button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PORTAL_API_BASE_URL } from '@/features/portal/config'

const examples = [
  {
    label: 'Chat Completions',
    tabLabel: 'Chat',
    path: '/v1/chat/completions',
    body: {
      model: 'deepseek-v4.1-flash-1017',
      messages: [{ role: 'user', content: 'Say hello.' }],
    },
    response: {
      choices: [{ message: { role: 'assistant', content: 'Hello!' } }],
    },
  },
  {
    label: 'Responses',
    tabLabel: 'Responses',
    path: '/v1/responses',
    body: { model: 'deepseek-v4-pro', input: 'Say hello.' },
    response: {
      output: [
        { type: 'message', content: [{ type: 'output_text', text: 'Hello!' }] },
      ],
    },
  },
]

function curlExample(example: (typeof examples)[number]) {
  return [
    `curl ${PORTAL_API_BASE_URL}${example.path}`,
    '  -H "Authorization: Bearer $TOKENLAND_API_KEY"',
    "  -H 'Content-Type: application/json'",
    `  -d '${JSON.stringify(example.body, null, 2)}'`,
  ].join(' ' + '\\' + '\n')
}

function ApiCode({ code }: { code: string }) {
  const parts: ReactNode[] = []
  let cursor = 0
  for (const match of code.matchAll(/("(?:[^"\\]|\\.)*")(\s*:)?/g)) {
    const [, value, keySeparator] = match
    parts.push(
      code.slice(cursor, match.index),
      <span
        key={match.index}
        className={keySeparator ? 'tl-api-code-key' : 'tl-api-code-string'}
      >
        {value}
      </span>
    )
    cursor = match.index + value.length
  }
  return (
    <pre className='tl-api-demo-code'>
      <code>
        {parts}
        {code.slice(cursor)}
      </code>
    </pre>
  )
}

export function PortalApiExamples() {
  const { t } = useTranslation()
  return (
    <section id='api-examples' className='tl-section tl-api-examples'>
      <AnimateInView className='tl-wrap'>
        <div className='tl-section-head'>
          <div>
            <p className='tl-kicker'>One gateway. Multiple protocols.</p>
            <h2>{t('API examples')}</h2>
            <p className='tl-section-desc'>{t('Send your first request.')}</p>
          </div>
          <Link className='tl-text-link' to='/' hash='start'>
            {t('View setup steps')} ↗
          </Link>
        </div>
        <Tabs defaultValue={examples[0].label} className='tl-api-demo-terminal'>
          <div className='tl-api-demo-toolbar'>
            <TabsList
              className='tl-api-demo-tabs'
              aria-label={t('API examples')}
            >
              {examples.map(({ label, tabLabel }) => (
                <TabsTrigger
                  className='tl-api-demo-tab'
                  key={label}
                  value={label}
                  aria-label={t(label)}
                >
                  {t(tabLabel)}
                </TabsTrigger>
              ))}
            </TabsList>
            <span className='tl-api-demo-brand'>{t('Token Land API')}</span>
          </div>
          {examples.map((example) => {
            const request = curlExample(example)
            const response = JSON.stringify(example.response, null, 2)
            return (
              <TabsContent
                key={example.label}
                value={example.label}
                className='tl-api-demo-panel'
              >
                <p className='tl-api-demo-endpoint'>
                  <span>POST</span> <code>{example.path}</code>
                </p>
                <div className='tl-api-demo-columns'>
                  <div className='tl-api-demo-block'>
                    <div className='tl-api-demo-label'>
                      <span>
                        {t('Request')} <small>cURL</small>
                      </span>
                      <CopyButton
                        className='tl-api-demo-copy'
                        size='sm'
                        value={request}
                        aria-label={t('Copy request')}
                      >
                        {t('Copy')}
                      </CopyButton>
                    </div>
                    <ApiCode code={request} />
                  </div>
                  <div className='tl-api-demo-block tl-api-demo-response'>
                    <div className='tl-api-demo-label'>
                      <span>
                        {t('Response')} <small>{t('Example response')}</small>
                      </span>
                      <CopyButton
                        className='tl-api-demo-copy'
                        size='sm'
                        value={response}
                        aria-label={t('Copy response')}
                      >
                        {t('Copy')}
                      </CopyButton>
                    </div>
                    <ApiCode code={response} />
                  </div>
                </div>
              </TabsContent>
            )
          })}
        </Tabs>
        <p className='tl-api-demo-status'>
          {t(
            'Choose an API format and replace the sample model with one from the model catalog.'
          )}
        </p>
      </AnimateInView>
    </section>
  )
}
