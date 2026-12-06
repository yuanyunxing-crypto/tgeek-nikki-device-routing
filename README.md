# TGEEK Nikki 设备分流

独立 LuCI 扩展，入口为「Nikki → 设备分流」。可按设备的 IPv4 和 IPv6 配置 YouTube、ChatGPT 等应用的出口。应用列表从当前 Nikki 配置中可复用的域名及规则集读取。未配置应用的流量沿用原规则。可另设国内直连、其余流量走指定组。

## 0.1.8 测试版

| OpenWrt | 软件包 |
| --- | --- |
| 24.10.5 x86/64 | IPK |
| 25.12.6 x86/64 | 签名 APK |

本版本以 Nikki 2026.10.10-r1 为测试基线。APK 已用 OpenWrt 25.12.6 SDK 验证签名。手机实际命中、关闭恢复以及 25.12.6 实机安装尚未完成验收。请先用一台设备小范围测试。

## 安装

将 release 目录里对应的包上传到路由器的 /tmp。APK 还需同时上传公钥及校验文件。

### OpenWrt 24.10

```sh
opkg install /tmp/luci-app-tgeek-nikki_0.1.8-1_all.ipk
```

### OpenWrt 25.12

```sh
cd /tmp
sha256sum -c TGEEK-Nikki-25-0.1.8.sha256 &&
install -m 0644 tgeek-nikki-25.pub /etc/apk/keys/tgeek-nikki-25.pub &&
apk add ./luci-app-tgeek-nikki-0.1.8-r1.apk
```

### GitHub 在线下载

可从仓库的 release 目录按目标版本在线下载。下载完成后运行上面的安装命令。

```sh
cd /tmp
base='https://raw.githubusercontent.com/yuanyunxing-crypto/tgeek-nikki-device-routing/main/release'
# OpenWrt 24.10
wget -O luci-app-tgeek-nikki_0.1.8-1_all.ipk "$base/luci-app-tgeek-nikki_0.1.8-1_all.ipk"
# OpenWrt 25.12
for file in luci-app-tgeek-nikki-0.1.8-r1.apk tgeek-nikki-25.pub TGEEK-Nikki-25-0.1.8.sha256; do
    wget -O "$file" "$base/$file" || break
done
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
