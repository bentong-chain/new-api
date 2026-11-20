package operation_setting

import (
	"errors"
	"net/url"
	"strings"

	"github.com/QuantumNous/new-api/setting/config"
)

// PortalSetting contains only public-facing operator contact and navigation data.
type PortalSetting struct {
	Enabled           bool   `json:"enabled"`
	MembershipURL     string `json:"membership_url"`
	TelegramURL       string `json:"telegram_url"`
	WeChatGroupQRCode string `json:"wechat_group_qrcode"`
}

var portalSetting = PortalSetting{Enabled: true}

func init() {
	config.GlobalConfig.Register("portal_setting", &portalSetting)
}

func GetPortalSetting() *PortalSetting {
	return &portalSetting
}

// ValidatePortalURL mirrors the public UI URL rules before storing an option.
func ValidatePortalURL(key, value string) error {
	value = strings.TrimSpace(value)
	if value == "" {
		return nil
	}
	invalid := errors.New("Enter a valid HTTP(S) URL without credentials.")
	if strings.IndexFunc(value, func(r rune) bool { return r <= 32 || r == '\\' }) >= 0 {
		return invalid
	}
	if key == "portal_setting.wechat_group_qrcode" && strings.HasPrefix(value, "/") && !strings.HasPrefix(value, "//") {
		return nil
	}
	u, err := url.Parse(value)
	if err != nil || (u.Scheme != "https" && u.Scheme != "http") || u.Hostname() == "" || u.User != nil || u.Opaque != "" {
		return invalid
	}
	if key == "portal_setting.telegram_url" && (u.Scheme != "https" || !strings.EqualFold(u.Hostname(), "t.me") || u.Port() != "") {
		return errors.New("Enter a valid HTTPS t.me link.")
	}
	return nil
}
