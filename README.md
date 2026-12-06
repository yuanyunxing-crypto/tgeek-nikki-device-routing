# TGEEK Nikki 设备分流

独立 LuCI 扩展，入口为「Nikki → 设备分流」。可按设备的 IPv4 和 IPv6 配置 YouTube、ChatGPT 等应用的出口。应用列表从当前 Nikki 配置中可复用的域名及规则集读取。未配置应用的流量沿用原规则。可另设国内直连、其余流量走指定组。

## 0.1.8 测试版

| OpenWrt | 软件包 |
| --- | --- |
| 24.10.5 x86/64 | IPK |
| 25.12.6 x86/64 | 签名 APK |

本版本以 Nikki 2026.10.10-r1 为测试基线。APK 已用 OpenWrt 25.12.6 SDK 验证签名。手机实际命中、关闭恢复以及 25.12.6 实机安装尚未完成验收。请先用一台设备小范围测试。

## 安装

将 `release/` 目录里对应的包上传到路由器的 `/tmp`。安装 APK 时请同时获取校验文件。使用签名验证安装时还需公钥。

### OpenWrt 24.10

```sh
opkg install /tmp/luci-app-tgeek-nikki_0.1.8-1_all.ipk
```

### OpenWrt 25.12

#### 方式一：导入公钥并验证签名

```sh
cd /tmp
sha256sum -c TGEEK-Nikki-25-0.1.8.sha256 &&
install -m 0644 tgeek-nikki-25.pub /etc/apk/keys/tgeek-nikki-25.pub &&
apk add ./luci-app-tgeek-nikki-0.1.8-r1.apk
```

#### 方式二：不导入公钥，单次安装

`--allow-untrusted` 允许本次安装未受信的签名包。先从本仓库下载 APK 和校验文件，再执行以下命令。SHA256 校验用于确认下载内容一致，签名验证请使用方式一。

```sh
cd /tmp &&
awk '$2 == "luci-app-tgeek-nikki-0.1.8-r1.apk" { print; found=1 } END { if (!found) exit 1 }' \
    TGEEK-Nikki-25-0.1.8.sha256 > TGEEK-Nikki-25-apk.sha256 &&
sha256sum -c TGEEK-Nikki-25-apk.sha256 &&
apk add --allow-untrusted ./luci-app-tgeek-nikki-0.1.8-r1.apk
```

### GitHub 在线下载

可从仓库的 release 目录按目标版本在线下载。下载完成后运行上面的安装命令。

```sh
cd /tmp
base='https://raw.githubusercontent.com/yuanyunxing-crypto/tgeek-nikki-device-routing/main/release'
# OpenWrt 24.10
wget -O luci-app-tgeek-nikki_0.1.8-1_all.ipk "$base/luci-app-tgeek-nikki_0.1.8-1_all.ipk"
# OpenWrt 25.12
wget -O luci-app-tgeek-nikki-0.1.8-r1.apk "$base/luci-app-tgeek-nikki-0.1.8-r1.apk" &&
wget -O TGEEK-Nikki-25-0.1.8.sha256 "$base/TGEEK-Nikki-25-0.1.8.sha256"
# 仅方式一需要下载公钥
wget -O tgeek-nikki-25.pub "$base/tgeek-nikki-25.pub"
```

## 使用与恢复

1. 在 Nikki 的局域网代理设置中确认目标设备走规则。
2. 在设备分流里为手机添加 IPv4 和 IPv6。比如 YouTube 选香港故转，ChatGPT 选日本故转。若想让其他应用继承原有分流，只配置指定应用模式。
3. 启用设备分流并点「保存并应用到 Nikki」。用新连接核对源地址、命中规则和代理链。
4. 如其他设备持续断网，关闭设备分流并应用后对照。操作会重载 Nikki，可能短暂中断正在使用的连接。卸载前先关闭并应用。

安装默认关闭。扩展通过 Nikki 原生追加规则加载设备策略。国内绕过开启时，严格全局模式不可用。现有追加规则保持原顺序，订阅内规则和新设备规则重叠时需要检查优先级。应用规则随订阅变动后，应重新应用设备分流。订阅移除目标组后的自动恢复尚未实现。

## 构建与发布

将 device 复制到目标 OpenWrt SDK 的 package/luci-app-tgeek-nikki，配置 feeds 后运行 make package/luci-app-tgeek-nikki/compile V=s。发布 v0.1.8 时上传 release 内的各个文件，并随 APK 提供公钥。源码仓库仅包含公开的设备分流代码及文档。

## v0.1.8 更新

- 列表和编辑弹窗统一显示中文分流方式。
- 同一台设备可分别为多个应用选择策略组或节点。
- 页面提供保存并应用、保存和复原。
