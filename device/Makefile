include $(TOPDIR)/rules.mk

PKG_NAME:=luci-app-tgeek-nikki
PKG_VERSION:=0.1.8
PKG_RELEASE:=1
PKGARCH:=all

include $(INCLUDE_DIR)/package.mk

define Package/luci-app-tgeek-nikki
  SECTION:=luci
  CATEGORY:=LuCI
  SUBMENU:=3. Applications
  TITLE:=TGEEK device routing for Nikki
  DEPENDS:=+luci-base +luci-app-nikki
endef

define Package/luci-app-tgeek-nikki/conffiles
/etc/config/tgeek_nikki
endef

define Build/Compile
endef

define Package/luci-app-tgeek-nikki/install
	$(CP) ./root/. $(1)/
endef

$(eval $(call BuildPackage,luci-app-tgeek-nikki))
