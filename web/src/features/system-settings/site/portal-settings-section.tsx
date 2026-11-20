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
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { portalPublicURL, resolvePortalConfig } from '@/features/portal/config'

import { FormDirtyIndicator } from '../components/form-dirty-indicator'
import { FormNavigationGuard } from '../components/form-navigation-guard'
import {
  SettingsForm,
  SettingsSwitchField,
} from '../components/settings-form-layout'
import { SettingsPageFormActions } from '../components/settings-page-context'
import { SettingsSection } from '../components/settings-section'
import { useSettingsForm } from '../hooks/use-settings-form'
import { useUpdateOption } from '../hooks/use-update-option'

type PortalSettingsValues = {
  portal_setting: {
    enabled: boolean
    membership_url: string
    telegram_url: string
    wechat_group_qrcode: string
  }
}

export function PortalSettingsSection(props: {
  defaultValues: PortalSettingsValues
}) {
  const { t } = useTranslation()
  const updateOption = useUpdateOption()
  const schema = z.object({
    portal_setting: z.object({
      enabled: z.boolean(),
      membership_url: z
        .string()
        .refine(
          (value) => !value.trim() || !!portalPublicURL(value),
          t('Enter a valid HTTP(S) URL without credentials.')
        ),
      telegram_url: z
        .string()
        .refine(
          (value) =>
            !value.trim() ||
            !!resolvePortalConfig({ telegram_url: value }).telegramURL,
          t('Enter a valid HTTPS t.me link.')
        ),
      wechat_group_qrcode: z
        .string()
        .refine(
          (value) => !value.trim() || !!portalPublicURL(value, true),
          t('Enter a valid image URL or local /path.')
        ),
    }),
  })
  const { form, handleSubmit, handleReset, isDirty, isSubmitting } =
    useSettingsForm<PortalSettingsValues>({
      defaultValues: props.defaultValues,
      resolver: zodResolver(schema),
      onSubmit: async (_data, changedFields) => {
        for (const [key, value] of Object.entries(changedFields)) {
          await updateOption.mutateAsync({
            key,
            value: typeof value === 'string' ? value.trim() : String(value),
          })
        }
      },
    })

  return (
    <>
      <FormNavigationGuard when={isDirty} />
      <SettingsSection title={t('Portal & Customer Support')}>
        <Form {...form}>
          <SettingsForm onSubmit={handleSubmit}>
            <SettingsPageFormActions
              onSave={handleSubmit}
              onReset={handleReset}
              isSaving={isSubmitting || updateOption.isPending}
              isResetDisabled={!isDirty}
            />
            <FormDirtyIndicator isDirty={isDirty} />
            <FormField
              control={form.control}
              name='portal_setting.enabled'
              render={({ field }) => (
                <SettingsSwitchField
                  controlId='portal-enabled'
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  label={t('Enable Portal Navigation')}
                  description={t(
                    'Use portal navigation, footer links and the floating support button.'
                  )}
                />
              )}
            />
            <FormField
              control={form.control}
              name='portal_setting.membership_url'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('Membership Recharge URL')}</FormLabel>
                  <FormControl>
                    <Input
                      type='url'
                      placeholder='https://example.com'
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    {t(
                      'Open the external membership website in a new tab. Leave empty to disable the link.'
                    )}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='portal_setting.telegram_url'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('Telegram Support URL')}</FormLabel>
                  <FormControl>
                    <Input
                      type='url'
                      placeholder='https://t.me/your_support'
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    {t(
                      'Use an HTTPS t.me link. Leave empty to show a pending notice.'
                    )}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='portal_setting.wechat_group_qrcode'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('WeChat Group QR Code URL')}</FormLabel>
                  <FormControl>
                    <Input placeholder='/images/wechat-group.png' {...field} />
                  </FormControl>
                  <FormDescription>
                    {t(
                      'Use an HTTP(S) image URL or a local /path. This is separate from WeChat login.'
                    )}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </SettingsForm>
        </Form>
      </SettingsSection>
    </>
  )
}
