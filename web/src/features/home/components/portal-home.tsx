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
import { useTranslation } from 'react-i18next'

import { AnimateInView } from '@/components/animate-in-view'
import { Button } from '@/components/ui/button'
import { PortalFAQ } from '@/features/portal/components/portal-faq'
import { portalPublicURL } from '@/features/portal/config'
import { useStatus } from '@/hooks/use-status'

import { PortalApiExamples } from './portal-api-examples'
import { PortalHero } from './portal-hero'
import { PortalModels } from './portal-models'

export function PortalHome({ signedIn }: { signedIn: boolean }) {
  const { t } = useTranslation()
  const { status } = useStatus()
  const docsURL = portalPublicURL(status?.docs_link)
  const defaultFaq = [
    {
      id: 'portal-1',
      question: t('Who is Token Land for?'),
      answer: t(
        'Token Land is for developers and small teams that use AI models in applications, coding tools, or workflows.'
      ),
    },
    {
      id: 'portal-2',
      question: t('Do I need an account with each model provider?'),
      answer: t(
        'Use a Token Land API key to call available models. Check the service documentation for supported models, protocols, regions, and terms.'
      ),
    },
    {
      id: 'portal-3',
      question: t('What is the difference between input and output pricing?'),
      answer: t(
        'Input is what you send to the model. Output is what it generates. Check each model’s pricing for input, output, caching, and long-context rates.'
      ),
    },
    {
      id: 'portal-4',
      question: t('Will I pay the prices shown on the homepage?'),
      answer: t(
        'Your actual charges depend on your user group, usage, and the model’s billing rules.'
      ),
    },
    {
      id: 'portal-5',
      question: t('Can I connect the tools I already use?'),
      answer: t(
        'Check your tool’s API protocol, version, and supported features against the integration documentation.'
      ),
    },
    {
      id: 'portal-6',
      question: t('What should I do if an API request fails?'),
      answer: t(
        'Check the API URL, model name, account status, and key permissions. Use the error code and request log to investigate further.'
      ),
    },
  ]
  const tools = [
    {
      name: 'DeepSeek Harness',
      logo: 'deepseek-harness',
      description: t('AI workflows for development tasks'),
    },
    {
      name: 'Codex',
      logo: 'codex',
      description: t('Write and understand code with AI'),
    },
    {
      name: 'Claude Code',
      logo: 'claude-code',
      description: t('Code and collaborate from your terminal'),
    },
    {
      name: 'WorkBuddy',
      logo: 'workbuddy',
      description: t('AI assistance for everyday office work'),
    },
  ]
  const scenarios = [
    {
      title: t('Stay focused while building.'),
      category: t('Build'),
      description: t(
        'Use models to understand code, implement features, and troubleshoot issues.'
      ),
      labels: [t('Code assistance'), t('Project development'), t('Agents')],
    },
    {
      title: t('Put knowledge to work.'),
      category: t('Understand'),
      description: t(
        'Build knowledge bases for document search, questions, and practical tasks.'
      ),
      labels: [
        t('Knowledge bases'),
        t('Document Q&A'),
        t('Information organization'),
      ],
    },
    {
      title: t('Spend less time on repetitive work.'),
      category: t('Automate'),
      description: t(
        'Use AI to organize content, extract data, and automate routine workflows.'
      ),
      labels: [t('Workflows'), t('Content processing'), t('Automation')],
    },
  ]

  return (
    <main className='token-land-home' id='top'>
      <PortalHero signedIn={signedIn} />
      <PortalModels signedIn={signedIn} />
      <PortalApiExamples />
      <section id='start' className='tl-section tl-section-soft'>
        <AnimateInView className='tl-wrap'>
          <div className='tl-center'>
            <p className='tl-kicker'>From zero to your first request</p>
            <h2>{t('Make your first API call.')}</h2>
            <p className='tl-section-desc'>
              {t('Get started with Token Land in three steps.')}
            </p>
          </div>
          <ol className='tl-step-grid'>
            <li className='tl-step'>
              <span className='tl-number' aria-hidden>
                01
              </span>
              <h3>{t('Create an account')}</h3>
              <p>
                {t(
                  'Sign up and sign in to Token Land. Add credit when you need it.'
                )}
              </p>
              <Link
                className='tl-text-link'
                to={signedIn ? '/wallet' : '/sign-up'}
              >
                {signedIn ? t('Wallet') : t('Sign up')} →
              </Link>
            </li>
            <li className='tl-step'>
              <span className='tl-number' aria-hidden>
                02
              </span>
              <h3>{t('Create an API key')}</h3>
              <p>
                {t(
                  'Create a key in the console and set the quota and allowed models for your project.'
                )}
              </p>
              <Link className='tl-text-link' to='/keys'>
                {t('Create an API key')} →
              </Link>
            </li>
            <li className='tl-step'>
              <span className='tl-number' aria-hidden>
                03
              </span>
              <h3>{t('Connect your application')}</h3>
              <p>
                {t(
                  'Configure the API URL, key, and model name, then send a test request.'
                )}
              </p>
              <Link className='tl-text-link' to='/' hash='api-examples'>
                {t('View API examples')} →
              </Link>
            </li>
          </ol>
        </AnimateInView>
      </section>
      <section id='integrations' className='tl-section'>
        <AnimateInView className='tl-wrap'>
          <div className='tl-center tl-tools-intro'>
            <p className='tl-kicker'>Fits into your workflow</p>
            <h2>{t('Keep using the tools you know.')}</h2>
            <p className='tl-section-desc'>
              {t(
                'Connect compatible tools using your API URL, key, and model name.'
              )}
            </p>
          </div>
          <div className='tl-tools-grid'>
            {tools.map((tool) => (
              <article key={tool.logo} className='tl-tool'>
                <div className='tl-tool-icon'>
                  <img
                    src={`/token-land-assets/${tool.logo}.svg`}
                    alt=''
                    width='32'
                    height='32'
                  />
                </div>
                <h3>{tool.name}</h3>
                <p>{tool.description}</p>
                {docsURL ? (
                  <a
                    className='tl-text-link'
                    href={docsURL}
                    target='_blank'
                    rel='noopener noreferrer'
                  >
                    {t('View integration docs')} ↗
                  </a>
                ) : (
                  <Link className='tl-text-link' to='/' hash='api-examples'>
                    {t('View API examples')} ↗
                  </Link>
                )}
              </article>
            ))}
          </div>
        </AnimateInView>
      </section>
      <section id='scenarios' className='tl-section'>
        <AnimateInView className='tl-wrap'>
          <div className='tl-section-head'>
            <div>
              <p className='tl-kicker'>Built around your ideas</p>
              <h2>{t('AI for the work you do.')}</h2>
              <p className='tl-section-desc'>
                {t(
                  'Bring model capabilities into real development, research, and daily work.'
                )}
              </p>
            </div>
          </div>
          <div className='tl-scenarios'>
            {scenarios.map((scenario, index) => (
              <article className='tl-scenario' key={scenario.title}>
                <span className='tl-scenario-num' aria-hidden>
                  {String(index + 1).padStart(2, '0')} / {scenario.category}
                </span>
                <h3>{scenario.title}</h3>
                <p>{scenario.description}</p>
                <ul className='tl-tag-row'>
                  {scenario.labels.map((label) => (
                    <li key={label}>{label}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </AnimateInView>
      </section>
      <PortalFAQ
        entries={
          Array.isArray(status?.faq) && status.faq.length > 0
            ? status.faq
            : defaultFaq
        }
        eyebrow='Good questions'
        heading={t('Questions before you get started?')}
        description={t('Answers to common questions about Token Land.')}
        enabled={status?.faq_enabled === true}
      />
      <section className='tl-section tl-cta'>
        <AnimateInView className='tl-wrap'>
          <div className='tl-cta-box'>
            <div>
              <h2>{t('Your next AI idea starts here.')}</h2>
              <p>
                {t('Explore models and connect your tools with Token Land.')}
              </p>
            </div>
            <Button
              variant='outline'
              role='link'
              className='tl-btn'
              render={<Link to={signedIn ? '/keys' : '/sign-up'} />}
            >
              {t('Get started with Token Land')}{' '}
              <span aria-hidden='true'>→</span>
            </Button>
          </div>
        </AnimateInView>
      </section>
    </main>
  )
}
