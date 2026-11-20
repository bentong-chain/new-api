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
import { Link, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { AnimateInView } from '@/components/animate-in-view'
import { Button } from '@/components/ui/button'
import { ModelCard } from '@/features/pricing/components/model-card'
import { usePricingData } from '@/features/pricing/hooks/use-pricing-data'
import { parseTags } from '@/features/pricing/lib/filters'
import { useStatus } from '@/hooks/use-status'
import { parseHeaderNavModulesFromStatus } from '@/lib/nav-modules'

export function PortalModels({ signedIn }: { signedIn: boolean }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { status } = useStatus()
  const { pricing } = parseHeaderNavModulesFromStatus(status ?? null)
  const available = pricing.enabled && (!pricing.requireAuth || signedIn)
  const { models, isLoading, error, refetch, priceRate, usdExchangeRate } =
    usePricingData(available)
  const [tag, setTag] = useState('')
  const tags = [...new Set(models.flatMap((model) => parseTags(model.tags)))]
  const selectedTag = tags.includes(tag) ? tag : ''
  const featured = selectedTag
    ? models
        .filter((model) => parseTags(model.tags).includes(selectedTag))
        .slice(0, 3)
    : models.slice(0, 6)

  return (
    <section id='models' className='tl-section tl-section-soft'>
      <AnimateInView className='tl-wrap'>
        <div className='tl-section-head'>
          <div>
            <p className='tl-kicker'>Find your model</p>
            <h2>{t('Find the right model for your task.')}</h2>
            <p className='tl-section-desc'>
              {t(
                'Compare models for everyday questions, coding, and complex reasoning.'
              )}
            </p>
          </div>
          {pricing.enabled && (
            <Link className='tl-text-link' to='/pricing'>
              {t('Explore all models')} ↗
            </Link>
          )}
        </div>
        {available && tags.length > 0 && (
          <div className='tl-price-tools'>
            <div
              className='tl-filters'
              role='group'
              aria-label={t('Filter models by tag')}
            >
              <Button
                size='sm'
                variant='ghost'
                className='tl-filter'
                aria-pressed={!selectedTag}
                onClick={() => setTag('')}
              >
                {t('All models')}
              </Button>
              {tags.map((value) => (
                <Button
                  key={value}
                  size='sm'
                  variant='ghost'
                  className='tl-filter'
                  aria-pressed={selectedTag === value}
                  onClick={() => setTag(value)}
                >
                  {value}
                </Button>
              ))}
            </div>
          </div>
        )}
        {available && featured.length > 0 && (
          <>
            <div className='tl-model-grid'>
              {featured.map((model) => (
                <ModelCard
                  key={model.model_name}
                  model={model}
                  appearance='portal'
                  tokenUnit='M'
                  priceRate={priceRate}
                  usdExchangeRate={usdExchangeRate}
                  onClick={(modelId) =>
                    void navigate({
                      to: '/pricing/$modelId',
                      params: { modelId },
                    })
                  }
                />
              ))}
            </div>
            <p className='tl-model-note'>
              {t(
                'Your actual charges depend on your user group, usage, and the model’s billing rules.'
              )}
            </p>
          </>
        )}
        {!pricing.enabled && (
          <p className='tl-section-desc'>
            {t('Model pricing is currently unavailable.')}
          </p>
        )}
        {pricing.enabled && !available && (
          <Link
            className='tl-text-link'
            to='/sign-in'
            search={{ redirect: '/pricing' }}
          >
            {t('Sign in to view model pricing')} →
          </Link>
        )}
        {available && isLoading && <p role='status'>{t('Loading...')}</p>}
        {available && error && (
          <p role='status'>
            {t('Could not load models.')}{' '}
            <Button size='sm' variant='outline' onClick={() => void refetch()}>
              {t('Retry')}
            </Button>
          </p>
        )}
        {available && !isLoading && !error && featured.length === 0 && (
          <p>{t('No models are currently available.')}</p>
        )}
      </AnimateInView>
    </section>
  )
}
