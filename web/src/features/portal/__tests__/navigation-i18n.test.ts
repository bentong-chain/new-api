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
import { createInstance } from 'i18next'
import { describe, expect, it } from 'vitest'

import { portalNavigation, resolvePortalConfig } from '@/features/portal/config'
import { resources } from '@/i18n/config'

const links = portalNavigation(resolvePortalConfig({ enabled: true }), {
  enabled: true,
  requiresAuth: false,
})

const expectedLabels: Record<string, string[]> = {
  en: [
    'Home',
    'Models & Pricing',
    'Integration Guides',
    'Use Cases',
    'FAQ',
    'Membership Recharge',
  ],
  zhCN: ['首页', '模型与定价', '接入指南', '使用场景', '常见问题', '会员代充'],
  zhTW: ['首頁', '模型與定價', '接入指南', '使用情境', '常見問題', '會員代儲'],
  fr: [
    'Accueil',
    'Modèles et tarifs',
    'Guides d’intégration',
    'Cas d’usage',
    'FAQ',
    'Recharge d’abonnement',
  ],
  ru: [
    'Главная',
    'Модели и цены',
    'Руководства по подключению',
    'Сценарии использования',
    'Частые вопросы',
    'Оплата подписки',
  ],
  ja: [
    'ホーム',
    'モデルと料金',
    '連携ガイド',
    '活用事例',
    'よくある質問',
    '会員プランのチャージ',
  ],
  vi: [
    'Trang chủ',
    'Mô hình và giá',
    'Hướng dẫn tích hợp',
    'Trường hợp sử dụng',
    'Câu hỏi thường gặp',
    'Nạp hộ gói thành viên',
  ],
}

describe('Portal menu translations', () => {
  it.each(Object.keys(resources))(
    'translates every portal entry in %s',
    async (language) => {
      const i18n = createInstance()
      await i18n.init({
        resources,
        lng: language,
        fallbackLng: false,
        load: 'currentOnly',
      })
      expect(links.map((link) => i18n.t(link.title))).toEqual(
        expectedLabels[language]
      )
    }
  )
})
