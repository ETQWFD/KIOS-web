# KIOS Web — KIOS64 2.17.0 (x86_64) 浏览器在线体验

在浏览器中直接体验自研 **KIOS64 2.17.0（Ningbo）** 桌面操作系统（**仅 64 位 x86_64**）。

- 在线地址：https://etqwfd.github.io/KIOS-web/
- 仓库：https://github.com/ETQWFD/KIOS-web
- 旧链接 `https://etqwfd.github.io/KIOS-web/kios64.html` 自动跳转首页
- 根路径镜像：`KIOS.img`（64 MB 原始预初始化盘）与 `KIOS.img.gz`（11,816,800 字节，页面实际加载）
- 默认中文（zh-CN）；其他语言可在系统终端用 `lang en-US / lang ja-JP / lang zh-CN` 切换
- 初始状态：已完成 2.17 初始化（管理员 `KIADIM` 免密、默认中文），启动完成后点击“登录”进入桌面

## 本轮 2.17.0 站点更新

1. **镜像更新**：`KIOS.img` / `KIOS.img.gz` 替换为最终 2.17.0 在干净 64 MB 盘上真实安装、完成 OOBE 并停留在登录界面的预初始化镜像（登录页版本 `KIOS64 2.17.0`）。
2. **缓存版本 bump**：`CACHE_NAME` 升至 `kios64-web-cache-v6`；镜像、Wasm、ROM 缓存键更新为 `?v=2.17.0`；页面启动自动清理旧的 `kios64-web-*` 缓存。
3. **镜像大小同步**：`IMG_GZ_SIZE = 11816800`（约 11.3 MB）；Wasm 约 13.7 MB；首次总下载约 25.0 MB，之后优先读 Cache Storage。
4. **页面文案与更新内容**：标题、版本徽章、快速上手、2.17 更新内容与页脚更新为 KIOS64 2.17.0 / Ningbo，并如实列出未完成项。

## 加载与缓存机制

1. 压缩传输：`KIOS.img.gz` 约 11.3 MB（解压后 64 MB），`qemu-system-x86_64.wasm.gz` 约 13.7 MB，首次总下载约 25.0 MB。
2. 两路独立进度 + 逐字节解压进度：分别显示系统镜像与 QEMU 运行环境的下载 / 缓存状态，下载后用 `DecompressionStream('gzip')` 流式解压。
3. Cache Storage 持久缓存：压缩包写入 `kios64-web-cache-v6`；刷新、重开标签、重启系统优先读缓存，不重复下载。
4. 重启不刷新页面：点击“重启系统”向 QEMU monitor 发送 `system_reset` 原地复位。
5. 全屏：页面顶部、画面右上角浮动按钮、工具栏三处入口；移动端可用页面内固定全屏兜底。
6. 移动端跨源隔离：`coi-serviceworker.js` 等待 Service Worker 真正 activated 后再刷新一次，并做防重入与失败限时提示。

## KIOS64 2.17.0 系统更新内容

- **X11 并发输入与阻塞修复**：鼠标 motion/button 与键盘 IRQ 注入 X11 连接并唤醒阻塞 reader；Linux ABI 新增 `pselect6`，`select()` 不再立即失败；实测 x11-client 收到按键与鼠标事件。
- **窗口动画与 Snap**：关闭 150ms ease-in 动画、最小化向任务栏收起/恢复动画；拖到屏幕底部可把最大化/半屏窗口还原为普通窗口，日志与截图实测通过。
- **KiosKiApi 与 UILab**：新增 `SYS_WM_SET_APP` / `kios_wm_set_app`，`libkios.kll` 导出 8 个符号；UILab 通过 KiosKiApi 成功为窗口设置应用图标。
- **浅色主题全补**：开机动画、登录界面、OOBE、文件属性（含证书状态）适配明暗主题；浅色启动、登录、OOBE 与文件属性均已截图验证。
- **稳定性与回归**：100 次壁纸切换循环无崩溃；保留 KThread 抢占与看门狗；X11 `_NET_SYSTEM_TRAY` SelectionOwner / SendEvent 最小路由已实现。
- **保留既有能力**：图标一致性、安装器与多磁盘驱动、PNG/JPG 壁纸与明暗主题、内存回收、Ed25519 签名 `.kpg`、终端网络栈、VNC 客户端（桥接外部 Linux，不是原生 QQ）、全局剪贴板/快捷键、三语。
- **尚未完成（诚实边界）**：KIOSFS 流式写块与 64KB gzip→tar 流式安装、DT_NEEDED/符号版本/dlopen、TLS/HTTPS 证书校验、AC97 音频、X11 MIT-SHM、完整托盘 UI、已装盘 GRUB 图形主题（缺 grub-mkimage 与 gfxterm/png 模块）未完成；Electron/原生 QQ 与微信 2.x 未打通。

## 语言设置

默认中文；其他语言在终端切换并持久保存：

```sh
lang en-US
lang ja-JP
lang zh-CN
```

## 技术实现

- 虚拟机：QEMU 8.2 x86_64 Wasm（ktock/qemu-wasm），TCG，512 MB 内存，x86_64 长模式。
- 启动参数：`-display none -monitor stdio -serial none -M pc -m 512M -accel tcg,tb-size=500 -L /pack-rom/ -nic none -drive file=/pack-rootfs/KIOS.img,format=raw,if=ide -boot c -no-reboot`。
- 画面：monitor `pmemsave 0xfd000000 3145728 fb.bin` 抓 1024×768×32bpp framebuffer，canvas 转 RGBA。
- 输入：键盘 `sendkey`，鼠标 `mouse_move` / `mouse_button`。
- 跨源隔离：GitHub Pages 不支持自定义响应头，`coi-serviceworker.js` 注入 COOP/COEP 启用 WebAssembly 线程与 SharedArrayBuffer。
- 缓存与压缩：Cache Storage `kios64-web-cache-v6` 缓存 `KIOS.img.gz` 与 wasm.gz；`DecompressionStream('gzip')` 内存解压。

## 目录结构

```
index.html                  唯一入口：KIOS64 2.17.0 x86_64 在线体验（QEMU Wasm）
kios64.html                 旧链接，自动跳转首页
coi-serviceworker.js        跨源隔离 Service Worker
KIOS.img / KIOS.img.gz      64 MB 预初始化镜像 / 11.3 MB gzip 压缩镜像
assets/qemu/                out.js / qemu-system-x86_64.wasm.gz / worker
assets/rom/                 SeaBIOS / VGA BIOS 等固件
```

## 诚实边界

- QEMU Wasm 依赖 `SharedArrayBuffer` 与跨源隔离；禁用 Service Worker 的内嵌浏览器/无痕模式会提示改用系统 Chrome / Edge / Firefox。
- 软件 TCG 在手机上帧率有限，不会达到原生速度；Web 端未做逐项性能仪表化。
- 网页镜像为预初始化登录界面，管理员免密；它不是完整 QQ 运行环境，2.17 仍未打通 Electron/QQ 的 P0 依赖。
