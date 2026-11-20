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
import { Headphones, MessageCircle, QrCode, Send } from 'lucide-react'
import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { Dialog } from '@/components/dialog'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

import type { PortalConfig } from '../config'
import { SupportContext } from '../support-context'

export function CustomerSupportProvider(props: {
  config: PortalConfig
  children: ReactNode
  landing?: boolean
}) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [failedQRCode, setFailedQRCode] = useState('')
  const qrFailed =
    !!failedQRCode && failedQRCode === props.config.wechatGroupQRCode
  const openSupport = useCallback(() => setOpen(true), [])
  const contact = useMemo(
    () => (props.config.enabled ? openSupport : undefined),
    [props.config.enabled, openSupport]
  )

  return (
    <SupportContext.Provider value={contact}>
      {props.children}
      {props.config.enabled && (
        <>
          <Button
            type='button'
            size='icon'
            className={cn(
              'fixed top-1/2 right-4 z-40 size-12 -translate-y-1/2 rounded-2xl shadow-lg sm:right-7 sm:size-14',
              props.landing && 'tl-support-launcher'
            )}
            aria-label={t('Contact Support')}
            aria-haspopup='dialog'
            aria-expanded={open}
            onClick={openSupport}
          >
            <Headphones className='size-6' aria-hidden='true' />
          </Button>
          <Dialog
            open={open}
            onOpenChange={setOpen}
            title={t('How can we help?')}
            description={t('Choose your preferred way to contact us.')}
            headerClassName={
              props.landing ? 'tl-support-dialog-header' : undefined
            }
            bodyClassName={props.landing ? 'tl-support-dialog-body' : undefined}
            contentClassName={cn(
              'sm:left-auto sm:right-24 sm:max-w-sm sm:translate-x-0',
              props.landing && 'tl-support-dialog'
            )}
            footer={
              !props.landing && (
                <Button variant='outline' onClick={() => setOpen(false)}>
                  {t('Close')}
                </Button>
              )
            }
          >
            <div className='space-y-4'>
              <section className='rounded-xl border p-4' aria-label='Telegram'>
                <h3 className='flex items-center gap-2 font-semibold'>
                  <Send
                    className='tl-telegram-icon size-5 text-sky-600'
                    aria-hidden='true'
                  />
                  Telegram
                </h3>
                <p className='text-muted-foreground my-2 text-sm'>
                  {t('Model integration, account and usage support.')}
                </p>
                {props.config.telegramURL ? (
                  <Button
                    variant='outline'
                    nativeButton={false}
                    role='link'
                    className='w-full'
                    render={
                      <a
                        href={props.config.telegramURL}
                        target='_blank'
                        rel='noopener noreferrer'
                      />
                    }
                  >
                    {t('Contact on Telegram')}
                  </Button>
                ) : (
                  <p className='text-muted-foreground rounded-lg border border-dashed p-3 text-center text-xs'>
                    {t('Telegram contact details will be available soon.')}
                  </p>
                )}
              </section>
              <section
                className='rounded-xl border p-4'
                aria-label={t('WeChat Group')}
              >
                <h3 className='flex items-center gap-2 font-semibold'>
                  <MessageCircle
                    className='tl-wechat-icon size-5 text-emerald-600'
                    aria-hidden='true'
                  />
                  {t('WeChat Group')}
                </h3>
                {props.config.wechatGroupQRCode && !qrFailed ? (
                  <div className='mt-3 text-center'>
                    <img
                      key={props.config.wechatGroupQRCode}
                      src={props.config.wechatGroupQRCode}
                      alt={t('WeChat group QR code')}
                      className='mx-auto size-40 rounded-lg bg-white object-contain p-2'
                      onError={() =>
                        setFailedQRCode(props.config.wechatGroupQRCode)
                      }
                    />
                    <p className='text-muted-foreground mt-2 text-xs'>
                      {t('Scan with WeChat to join the group.')}
                    </p>
                  </div>
                ) : (
                  <div className='text-muted-foreground mt-3 flex items-center gap-3 rounded-lg border border-dashed p-3'>
                    <QrCode className='size-9 shrink-0' aria-hidden='true' />
                    <p className='text-xs'>
                      {qrFailed
                        ? t(
                            'Unable to load the QR code. Please contact us on Telegram.'
                          )
                        : t('WeChat group QR code will be available soon.')}
                    </p>
                  </div>
                )}
              </section>
            </div>
          </Dialog>
        </>
      )}
    </SupportContext.Provider>
  )
}
