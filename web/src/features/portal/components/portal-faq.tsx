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
import { useTranslation } from 'react-i18next'

import { AnimateInView } from '@/components/animate-in-view'
import { RichContent } from '@/components/rich-content'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

import { useCustomerSupport } from '../support-context'

export function PortalFAQ(props: {
  entries: unknown
  enabled: boolean
  heading?: string
  eyebrow?: string
  description?: string
}) {
  const { t } = useTranslation()
  const openSupport = useCustomerSupport()
  const Content = props.eyebrow ? AnimateInView : 'div'
  const entries: { id: string; question: string; answer: string }[] = []
  const seen = new Set<string>()
  if (props.enabled && Array.isArray(props.entries)) {
    for (const item of props.entries) {
      if (
        item &&
        typeof item.question === 'string' &&
        typeof item.answer === 'string' &&
        item.question.trim() &&
        item.answer.trim()
      ) {
        const id = `${String(item.id ?? '')}:${item.question}`
        if (seen.has(id)) continue
        seen.add(id)
        entries.push({
          id,
          question: item.question,
          answer: item.answer,
        })
      }
    }
  }
  return (
    <section
      id='faq'
      className={cn(
        'scroll-mt-24',
        props.eyebrow ? 'tl-section' : 'border-t px-6 py-16 md:py-24'
      )}
    >
      <Content
        className={
          props.eyebrow
            ? 'tl-wrap tl-faq-layout'
            : 'mx-auto grid max-w-6xl gap-8 md:grid-cols-[1fr_2fr]'
        }
      >
        <div>
          {props.eyebrow && <p className='tl-kicker'>{props.eyebrow}</p>}
          <h2 className='text-2xl font-semibold'>
            {props.heading ?? t('Frequently Asked Questions')}
          </h2>
          {props.description && (
            <p className='tl-section-desc text-muted-foreground mt-3'>
              {props.description}
            </p>
          )}
          {openSupport && (
            <Button
              variant='link'
              className='tl-text-link mt-4 px-0'
              onClick={openSupport}
            >
              {t('Still have questions? Contact us.')}
            </Button>
          )}
        </div>
        {entries.length ? (
          <Accordion>
            {entries.map((item) => (
              <AccordionItem key={item.id} value={item.id}>
                <AccordionTrigger>{item.question}</AccordionTrigger>
                <AccordionContent>
                  <RichContent mode='markdown' content={item.answer} />
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        ) : (
          <p className='text-muted-foreground'>
            {t(
              'Questions will be added here soon. You can contact support for help.'
            )}
          </p>
        )}
      </Content>
    </section>
  )
}
