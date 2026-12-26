# KIOS Web — KIOS64 2.16.0 (x86_64) 浏览器在线体验

在浏览器中直接体验自研 **KIOS64 2.16.0（Shaoxing）** 桌面操作系统（**仅 64 位 x86_64**）。

- 在线地址：https://etqwfd.github.io/KIOS-web/
- 仓库：https://github.com/ETQWFD/KIOS-web
- 旧链接 `https://etqwfd.github.io/KIOS-web/kios64.html` 自动跳转首页
- 根路径镜像：`KIOS.img`（64 MB 原始预初始化盘）与 `KIOS.img.gz`（11,812,770 字节，页面实际加载）
- 默认中文（zh-CN）；其他语言可在系统终端用 `lang en-US / lang ja-JP / lang zh-CN` 切换
- 初始状态：已完成 2.16 初始化（管理员 `KIADIM` 免密、默认中文），启动完成后点击“登录”进入桌面

## 本轮 2.16.0 站点更新

1. **镜像更新**：`KIOS.img` / `KIOS.img.gz` 替换为最终 2.16.0 在干净 64 MB 盘上真实安装、完成 OOBE 并停留在登录界面的预初始化镜像（登录页版本 `KIOS64 2.16.0`）。
2. **缓存版本 bump**：`CACHE_NAME` 升至 `kios64-web-cache-v5`；镜像、Wasm、ROM 缓存键更新为 `?v=2.16.0`；页面启动自动清理旧的 `kios64-web-*` 缓存。
3. **镜像大小同步**：`IMG_GZ_SIZE = 11813046`（约 11.3 MB）；Wasm 约 13.7 MB；首次总下载约 25.0 MB，之后优先读 Cache Storage。
4. **页面文案与更新内容**：标题、版本徽章、快速上手、2.16 更新内容与页脚更新为 KIOS64 2.16.0 / Shaoxing，并如实列出未完成项。

## 加载与缓存机制

1. 压缩传输：`KIOS.img.gz` 约 11.3 MB（解压后 64 MB），`qemu-system-x86_64.wasm.gz` 约 13.7 MB，首次总下载约 25.0 MB。
2. 两路独立进度 + 逐字节解压进度：分别显示系统镜像与 QEMU 运行环境的下载 / 缓存状态，下载后用 `DecompressionStream('gzip')` 流式解压。
3. Cache Storage 持久缓存：压缩包写入 `kios64-web-cache-v5`；刷新、重开标签、重启系统优先读缓存，不重复下载。
4. 重启不刷新页面：点击“重启系统”向 QEMU monitor 发送 `system_reset` 原地复位。
5. 全屏：页面顶部、画面右上角浮动按钮、工具栏三处入口；移动端可用页面内固定全屏兜底。
6. 移动端跨源隔离：`coi-serviceworker.js` 等待 Service Worker 真正 activated 后再刷新一次，并做防重入与失败限时提示。

## KIOS64 2.16.0 系统更新内容

- **图标一致性修复**：四窗品牌只保留在 GRUB、开机动画、OOBE、开始按钮/开始菜单头部；桌面应用、任务管理器系统进程、窗口标题栏、任务栏按钮全部改用专属图标或 `.ki` 内嵌图标，未知程序显示灰底 `?`。
- **窗口交互增强**：150ms 打开动画；拖拽标题栏仅画虚线预览框、松手提交；左/右/顶部边缘 Snap 半屏或最大化；任务栏按钮右键菜单与 500ms 悬停标题提示；圆角与轻阴影沿用。
- **安装器与磁盘**：IDE / AHCI / virtio-blk / virtio-scsi 四类磁盘；无盘 Live 空状态与重新扫描；FAT16 引导分区 + KIOSFS 数据分区；已装盘从硬盘启动进入 OOBE。
- **桌面与主题**：PNG/JPG 壁纸与文件选择；明暗主题覆盖设置、文件管理器、任务管理器、系统属性、磁盘管理、重置此系统；任务栏重做；`.ki` 元数据全链路统一；D-Bus Notify 通知中心。
- **稳定性与内存**：内核堆升级为 16 类 size-class free list，`kmfree` 真实回收复用；看门狗 60 秒长跑不蓝屏，`wdsim` 5 秒触发 STOP 0xFC。
- **保留 2.11 能力**：Ed25519 签名 `.kpg`、RTC 软件偏移、终端网络栈、VNC 客户端（桥接外部 Linux，不是原生 QQ）、全局剪贴板/快捷键、三语。
- **未完成项（诚实边界）**：QQ P0 中 DT_NEEDED/dlopen、TLS/HTTPS、`_NET_SYSTEM_TRAY` 托盘未做；X11 输入回传代码已写但缺并发端到端证据；AC97 音频、`KiosKiApi.set_window_app`、X11 SHM、已装盘 GRUB 图形主题、NVMe/USB、KIOS-web 抢占调度均未做；微信 2.x 不可行。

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
- 缓存与压缩：Cache Storage `kios64-web-cache-v5` 缓存 `KIOS.img.gz` 与 wasm.gz；`DecompressionStream('gzip')` 内存解压。

## 目录结构

```
index.html                  唯一入口：KIOS64 2.16.0 x86_64 在线体验（QEMU Wasm）
kios64.html                 旧链接，自动跳转首页
coi-serviceworker.js        跨源隔离 Service Worker
KIOS.img / KIOS.img.gz      64 MB 预初始化镜像 / 11.3 MB gzip 压缩镜像
assets/qemu/                out.js / qemu-system-x86_64.wasm.gz / worker
assets/rom/                 SeaBIOS / VGA BIOS 等固件
```

## 诚实边界

- QEMU Wasm 依赖 `SharedArrayBuffer` 与跨源隔离；禁用 Service Worker 的内嵌浏览器/无痕模式会提示改用系统 Chrome / Edge / Firefox。
- 软件 TCG 在手机上帧率有限，不会达到原生速度；Web 端未做逐项性能仪表化。
- 网页镜像为预初始化登录界面，管理员免密；它不是完整 QQ 运行环境，2.16 仍未打通 Electron/QQ 的 P0 依赖。
