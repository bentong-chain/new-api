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

const providers = [
  {
    logo: 'openai',
    name: 'OpenAI',
    x: 100,
    y: 105,
    path: 'M280 230 C210 230 215 105 100 105',
    duration: '4.8s',
    delay: '-1s',
  },
  {
    logo: 'anthropic',
    name: 'Anthropic',
    x: 70,
    y: 230,
    path: 'M280 230 C200 230 160 230 70 230',
    duration: '4.1s',
    delay: '-2.7s',
  },
  {
    logo: 'gemini',
    name: 'Gemini',
    x: 100,
    y: 355,
    path: 'M280 230 C210 230 215 355 100 355',
    duration: '5.2s',
    delay: '-3.8s',
  },
  {
    logo: 'deepseek',
    name: 'DeepSeek',
    x: 460,
    y: 105,
    path: 'M280 230 C350 230 345 105 460 105',
    duration: '4.5s',
    delay: '-2.2s',
  },
  {
    logo: 'qwen',
    name: 'Qwen',
    x: 490,
    y: 230,
    path: 'M280 230 C360 230 400 230 490 230',
    duration: '4.3s',
    delay: '-0.5s',
  },
  {
    logo: 'kimi',
    name: 'Kimi',
    x: 460,
    y: 355,
    path: 'M280 230 C350 230 345 355 460 355',
    duration: '5s',
    delay: '-3.3s',
  },
  {
    logo: 'grok',
    name: 'Grok',
    x: 280,
    y: 64.4,
    path: 'M280 230 L280 64.4',
    duration: '4.4s',
    delay: '-2.1s',
  },
]

const providerStrip = [
  ...providers,
  { logo: 'mistral', name: 'Mistral' },
  { logo: 'meta', name: 'Meta' },
  { logo: 'cohere', name: 'Cohere' },
  { logo: 'zhipu', name: 'GLM' },
  { logo: 'minimax', name: 'MiniMax' },
  { logo: 'doubao', name: 'Doubao' },
  { logo: 'hunyuan', name: 'Hunyuan' },
  { logo: 'stepfun', name: 'StepFun' },
]

export function PortalHero({ signedIn }: { signedIn: boolean }) {
  const { t } = useTranslation()

  return (
    <>
      <section className='tl-hero'>
        <div className='tl-wrap tl-hero-grid landing-animate-fade-up'>
          <div>
            <p className='tl-eyebrow'>Your next AI journey starts here</p>
            <h1>
              {t('One account,')}
              <br />
              <span className='tl-gradient-text'>
                {t('Access the world’s leading AI models.')}
              </span>
            </h1>
            <p className='tl-hero-desc'>
              {t(
                'Manage model access, API keys, and usage costs in one place with Token Land.'
              )}
            </p>
            <div className='tl-hero-actions'>
              <Button
                className='tl-btn tl-btn-primary'
                render={<Link to={signedIn ? '/keys' : '/sign-up'} />}
              >
                {t('Get started')} <span aria-hidden='true'>→</span>
              </Button>
              <Button
                className='tl-btn'
                variant='outline'
                render={<Link to='/' hash='models' />}
              >
                {t('Explore models & pricing')}
              </Button>
            </div>
            <div className='tl-hero-meta'>
              <span>{t('Multiple models')}</span>
              <span>{t('Pay as you go')}</span>
              <span>{t('Usage details')}</span>
            </div>
            <p className='tl-hero-guide'>
              {t('New to model APIs?')}{' '}
              <Link to='/' hash='start'>
                {t('View setup steps')} ↗
              </Link>
            </p>
          </div>
          <div
            className='tl-model-network'
            role='img'
            aria-label={t('One gateway connects you to multiple AI models')}
          >
            <div className='tl-network-stage' aria-hidden='true'>
              <div className='tl-network-orbit' />
              <div className='tl-network-orbit tl-network-orbit-outer' />
              <div className='tl-network-halo' />
              <svg
                className='tl-network-canvas'
                viewBox='0 0 560 460'
                preserveAspectRatio='none'
              >
                <defs>
                  <linearGradient
                    id='tl-network-gradient'
                    x1='0'
                    y1='0'
                    x2='1'
                    y2='1'
                  >
                    <stop offset='0' stopColor='#b3a6ef' stopOpacity='.45' />
                    <stop offset='.5' stopColor='#a799ed' stopOpacity='.85' />
                    <stop offset='1' stopColor='#81d4db' stopOpacity='.55' />
                  </linearGradient>
                </defs>
                {[
                  ...providers,
                  {
                    logo: 'more',
                    x: 280,
                    path: 'M280 230 L280 395.6',
                    duration: '4.7s',
                    delay: '-1.6s',
                  },
                ].map((node) => (
                  <g key={node.logo}>
                    <path className='tl-network-link' d={node.path} />
                    <path
                      className='tl-network-flow'
                      d={node.path}
                      style={{ animationDelay: node.delay }}
                    />
                    <circle
                      className={
                        node.x > 280 || node.logo === 'grok'
                          ? 'tl-network-packet tl-network-packet-cyan'
                          : 'tl-network-packet'
                      }
                      r={3}
                    >
                      <animateMotion
                        dur={node.duration}
                        begin={node.delay}
                        repeatCount='indefinite'
                        path={node.path}
                      />
                    </circle>
                  </g>
                ))}
              </svg>
              <div className='tl-network-hub'>
                <img src='/token-land.png' alt='' width='72' height='72' />
                <strong>
                  Token <span>Land</span>
                </strong>
              </div>
              {providers.map(({ logo, name, x, y }) => (
                <div
                  key={logo}
                  className='tl-network-node'
                  style={{
                    left: `${(x / 560) * 100}%`,
                    top: `${(y / 460) * 100}%`,
                  }}
                >
                  <img
                    src={`/token-land-assets/${logo}.svg`}
                    alt=''
                    width='29'
                    height='29'
                  />
                  <span>{name}</span>
                </div>
              ))}
              <div
                className='tl-network-node tl-network-node-more'
                style={{ left: '50%', top: '86%' }}
              >
                <div className='tl-network-more-dots'>
                  <i />
                  <i />
                  <i />
                </div>
                <span>{t('More models')}</span>
              </div>
            </div>
          </div>
        </div>
      </section>
      <div className='tl-provider-strip'>
        <AnimateInView className='tl-wrap tl-provider-strip-inner'>
          <div className='tl-provider-marquee'>
            <div className='tl-provider-track'>
              {[false, true].map((duplicate) => (
                <ul
                  key={String(duplicate)}
                  className='tl-provider-group'
                  aria-hidden={duplicate || undefined}
                  aria-label={t('Model providers')}
                >
                  {providerStrip.map(({ logo, name }) => (
                    <li key={logo} className='tl-provider-name'>
                      <img
                        className='tl-provider-logo'
                        src={`/token-land-assets/${logo}.svg`}
                        alt=''
                        width='26'
                        height='26'
                      />
                      {logo === 'anthropic' ? (
                        <em>{name}</em>
                      ) : (
                        <span>{name}</span>
                      )}
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </AnimateInView>
      </div>
    </>
  )
}
