# KIOS Web — KIOS64 2.8.0 (x86_64) 浏览器在线体验

在浏览器中直接体验自研 **KIOS64 2.8.0（Taihang）** 桌面操作系统（**仅 64 位 x86_64**，不再提供任何 32 位系统）。

- 在线体验：https://etqwfd.github.io/KIOS-web/
- 旧链接 https://etqwfd.github.io/KIOS-web/kios64.html 自动跳转到首页
- 仓库：https://github.com/ETQWFD/KIOS-web
- 根路径镜像：`KIOS.img`（64 MB 原始安装盘）与 `KIOS.img.gz`（3.6 MB 压缩版，页面实际加载）
- 默认语言：**中文（zh-CN）**；其他语言仅能在系统终端用 `lang en-US / lang ja-JP / lang zh-CN` 切换
- 初始状态：已完成 2.8 初始化（管理员 `KIADIM` 免密、默认中文），启动完成后点击“登录”进入桌面

## 加载与缓存机制（本轮修复重点）

1. **压缩传输，首屏更小**：`KIOS.img.gz` 约 3.6 MB（解压后 64 MB），`qemu-system-x86_64.wasm.gz` 约 13.7 MB（解压后约 38.9 MB），首次总下载约 17.7 MB（旧版为 64 + 14 MB 镜像与运行时且每次重新下载）。
2. **两路独立进度 + 逐字节解压进度**：加载面板分别显示“KIOS.img.gz 系统镜像”和“QEMU 运行环境 wasm.gz”的下载 / 缓存状态；下载完成后用 `DecompressionStream('gzip')` 逐块解压，并实时显示 0–100% 已解压 MB 数。
3. **Cache Storage 持久缓存**：下载完成的压缩包写入浏览器 `kios64-web-cache-v3` 缓存；刷新页面、重新打开标签或重启系统时优先 `cache.match()` 读取本地缓存，**不再重新下载**，只做本地流式解压；旧版本缓存会自动清理。
4. **重启不刷新页面**：点击“重启系统”直接向 QEMU monitor 发送 `system_reset` 复位虚拟机，不重新下载、不重新解压镜像、不重新初始化 Wasm。
5. **全屏按钮**：页面顶部、画面右上角浮动按钮、工具栏三处均提供“全屏”；桌面浏览器用 Fullscreen API，移动端若拒绝 Fullscreen API 会自动切换为页面内固定全屏兜底。
6. **移动端跨源隔离修复**：重写 `coi-serviceworker.js`，等待 Service Worker 真正 `activated` 后再刷新一次，并加入 `sessionStorage` 防重入保护，修复旧版在部分手机 WebView 中卡在“正在启用跨源隔离（首次打开页面会自动刷新一次）…”的问题；若浏览器禁用 Service Worker，12 秒内给出明确提示而不是无限转圈。
7. **运行性能调整**：启动阶段与稳定运行阶段降低 `pmemsave` framebuffer 抓取频率，把 CPU 更多让给 QEMU 客户机并改善鼠标响应。

## 系统更新（KIOS64 2.8.0 及 2.6–2.8 累积内容）

- **内核蓝屏 BSOD + 崩溃转储**：内核态 `#DE/#UD/#GP/#PF/#DF/#SS`、断言失败与显式 `kpanic` 触发；用户态异常只杀进程不蓝屏；`CrashDump`（4648 字节）写入 `/system/dumps/crash-<epoch>.dmp`；10 秒倒计时自动重启或任意键重启；联网上传为预留接口（未配置服务器时静默跳过）。
- **图片查看器**：24/32 位 BMP、8 位 RGB/RGBA 非隔行 PNG；适配/100%/200%/400% 缩放，方向键平移；`Pictures` 内置示例 PNG/BMP。
- **任务管理器**：进程 / 服务 / 启动三页签，实时 CPU% 与内存，结束任务保护。
- **系统属性**：作者 `KIOS ET`、开发者 `KIADIM (KIOS Dev Team)`、版本 2.8.0、CPUID、TSC 频率、内存用量与当前用户。
- **基础能力（2.4 累积）**：中文默认界面、OOBE 自定义用户名与密码、系统盘/数据盘图标、过滤引导盘、重置此系统（完整/保留个人文件/保留用户数据）。

## 语言设置

默认中文，安装器、OOBE 与设置界面均无语言切换入口；其他语言只能在系统终端切换并持久保存：

```sh
lang en-US
lang ja-JP
lang zh-CN
```

## 技术实现

- **虚拟机**：QEMU 8.2 x86_64 Wasm（[ktock/qemu-wasm](https://github.com/ktock/qemu-wasm)），TCG 模式，512 MB 内存，x86_64 长模式。
- **启动参数**：`-display none -monitor stdio -serial none -M pc -m 512M -accel tcg,tb-size=500 -L /pack-rom/ -nic none -drive file=/pack-rootfs/KIOS.img,format=raw,if=ide -boot c -no-reboot`。
- **画面**：monitor `pmemsave 0xfd000000 3145728 fb.bin` 抓 1024×768×32bpp framebuffer，canvas 转 RGBA。
- **输入**：键盘 `sendkey`，鼠标相对移动 `mouse_move` / `mouse_button`（小步长拆分）。
- **跨源隔离**：GitHub Pages 不支持自定义响应头，`coi-serviceworker.js` 注入 COOP/COEP 以启用 WebAssembly 线程与 SharedArrayBuffer。
- **缓存与压缩**：Cache Storage `kios64-web-cache-v3` 缓存 `KIOS.img.gz` / `qemu-system-x86_64.wasm.gz`；`DecompressionStream('gzip')` 内存解压。

## 目录结构

```
index.html                  唯一入口：KIOS64 2.8.0 x86_64 在线体验（QEMU Wasm）
kios64.html                 旧链接，自动跳转到首页
coi-serviceworker.js        跨源隔离 Service Worker（修复无限刷新版）
KIOS.img / KIOS.img.gz      64 MB 原始安装镜像 / 3.6 MB gzip 压缩镜像
assets/qemu/                out.js / qemu-system-x86_64.wasm.gz / worker
assets/rom/                 SeaBIOS / VGA BIOS 等固件
```

## 诚实边界

- QEMU Wasm 的线程与共享内存依赖 `SharedArrayBuffer` 和跨源隔离；部分应用内嵌浏览器/无痕模式会禁用 Service Worker，此时页面会明确提示改用系统 Chrome / Edge / Firefox，而不能凭空绕过浏览器安全限制。
- 软件 TCG 模拟在手机上帧率有限；已通过压缩、缓存、减少 framebuffer 轮询降低等待，但不会达到原生系统速度。
- 仓库不再包含 KIOS 1.0（32 位）或 v86 页面；全部在线体验只运行 64 位 KIOS64 2.8.0。