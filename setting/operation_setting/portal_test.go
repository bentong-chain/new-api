package operation_setting

import (
	"testing"

	"github.com/stretchr/testify/assert"
)

func TestValidatePortalURL(t *testing.T) {
	for _, tc := range []struct {
		name, key, value string
		valid            bool
	}{
		{"empty contact", "portal_setting.telegram_url", "", true},
		{"external membership", "portal_setting.membership_url", "https://members.example.com/", true},
		{"telegram", "portal_setting.telegram_url", "https://t.me/support", true},
		{"local QR", "portal_setting.wechat_group_qrcode", "/images/group.png", true},
		{"remote QR", "portal_setting.wechat_group_qrcode", "https://example.com/group.png", true},
		{"script", "portal_setting.membership_url", "javascript:alert(1)", false},
		{"credentials", "portal_setting.membership_url", "https://user:secret@example.com", false},
		{"fake Telegram", "portal_setting.telegram_url", "https://t.me.evil.com/support", false},
		{"insecure Telegram", "portal_setting.telegram_url", "http://t.me/support", false},
		{"external QR shorthand", "portal_setting.wechat_group_qrcode", "//example.com/group.png", false},
		{"backslash", "portal_setting.wechat_group_qrcode", "/\\example.com/group.png", false},
	} {
		t.Run(tc.name, func(t *testing.T) {
			err := ValidatePortalURL(tc.key, tc.value)
			if tc.valid {
				assert.NoError(t, err)
			} else {
				assert.Error(t, err)
			}
		})
	}
}
