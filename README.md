# KIOS64 Web

在浏览器中直接体验 **KIOS64** 桌面操作系统的公开网站：基于 QEMU Wasm 在浏览器本地启动 x86_64 虚拟机，加载 QEMU 中安装好的 KIOS64 磁盘镜像，无需后端服务器。

- 在线体验：https://etqwfd.github.io/KIOS-web/
- 仓库：https://github.com/ETQWFD/KIOS-web
- 当前镜像：KIOS64 **v2.4.0（Taihang）**，在 QEMU 中全新安装的 64 MB raw 磁盘镜像；网页端直接调用根路径 `KIOS.img`（`https://etqwfd.github.io/KIOS-web/KIOS.img`），不拆分、不在浏览器内解压
- 默认语言：**中文（zh-CN）**
- 初始状态：已完成 2.4 初始化（默认中文、管理员 `KIADIM` 免密），启动后直接进入登录界面，点击“登录”进入桌面（网页镜像预先完成 OOBE，避免浏览器软模拟写盘过慢；全新 ISO 安装仍会进入 OOBE）

## 体验方式

1. 打开 https://etqwfd.github.io/KIOS-web/ ，等待浏览器直接读取根路径 `KIOS.img` 并启动虚拟机（约 64 MB；无本地解压、无 Cache API 写缓存）。
2. 启动完成进入 **KIOS64 登录界面**：直接点击“登录”即可（管理员 `KIADIM`，密码为空）。全新安装 ISO 首次启动会进入 OOBE 向导，可自定义用户名与密码。
   - 填写的用户名会立即成为系统账户（例如 `Alice`），用户目录 `/user/Alice/`、登录界面、桌面任务栏与终端 `whoami` 全部同步。
3. 进入桌面后：双击桌面图标打开“此电脑 / 文件管理器 / 终端 / 设置 / 任务管理器”等应用；拖动鼠标即可移动系统光标。
4. 刷新网页会重新从仓库镜像启动，所有操作恢复初始镜像状态（不会写回仓库）。

建议使用桌面版 Chrome / Edge 浏览器（需要 WebAssembly 线程与 `SharedArrayBuffer`）。站点通过 `coi-serviceworker.js` 自动补齐 COOP/COEP 跨源隔离响应头，首次打开会自动刷新一次。

## KIOS64 2.4.0 更新内容

- **OOBE 自定义用户名与密码**：默认显示 `KIADIM` 可直接编辑；用户名非法 / 为空 / 已存在会给出提示；密码可留空；新用户名立即生效并动态切换用户目录与登录账户。
- **“此电脑”过滤引导盘**：引导分区 `P:` 不再出现在“此电脑”列表和驱动器导航栏中，但仍保留在 `drives_scan()` 与磁盘管理中。
- **磁盘图标**：系统盘 O: 为绿色硬盘 + 白色齿轮；普通数据卷为紫色硬盘 + 白色磁盘；引导盘 P: 为蓝色硬盘 + 白色电源符号。
- **安装程序隐藏**：安装开始即写入 `/system/.installed`；已安装系统启动后桌面与开始菜单不再显示“安装程序”，而 live 启动（无 `.installed`）仍显示并自动打开安装器。安装器不再提供语言选择步骤。
- **重置此系统**：设置页面新增“重置此系统”卡片，支持三种模式并带警告确认、进度与自动重启：
  - 完整重置：清除所有用户数据并恢复出厂状态，重启后重新进入 OOBE（默认用户 `KIADIM`、无密码、中文）；
  - 重置系统，保留个人文件：重置 `/system`，保留用户名、密码及 `Desktop / Documents / Downloads`，重启回登录界面；
  - 保留全部用户数据：重置 `/system`，完整保留整个 `/user/<用户名>`（含配置与全部文件）。
  - 恢复归档保存在 `/system/reset/factory.tar.gz`，重置后自动写回自身，可反复执行重置。
- **默认中文**：系统启动、OOBE、安装器与设置界面默认均为中文；图形界面（OOBE / 安装器 / 设置）不提供任何语言切换入口。

## 语言设置

镜像默认中文，并且**其他语言只能在系统内打开“终端”使用 `lang` 命令切换**；切换结果会写入 `/system/config/locale.conf` 与当前用户 `.config/locale.conf`，重启后保持：

```sh
lang en-US   # 切换为英文
lang ja-JP   # 切换为日文
lang zh-CN   # 恢复中文
```

设置界面只保留输入法、账户信息和“重置此系统”，没有语言切换按钮。

## 技术实现

- **虚拟机**：QEMU 8.2 x86_64（Wasm 预构建 `qemu-system-x86_64.wasm`，来自 [ktock/qemu-wasm](https://github.com/ktock/qemu-wasm)），TCG 模式，512 MB 内存。
- **启动参数**：`-display none -monitor stdio -serial none -M pc -m 512M -accel tcg,tb-size=500 -L /pack-rom/ -nic none -drive file=/pack-rootfs/KIOS.img,format=raw,if=ide -boot c -no-reboot`。
- **画面**：通过 QEMU monitor 的 `pmemsave 0xfd000000 3145728 fb.bin` 抓取 1024×768×32bpp 线性帧缓冲（BGRA），在页面 canvas 中转为 RGBA 渲染。
- **输入**：浏览器键盘/鼠标事件转换为 monitor 的 `sendkey` 与相对鼠标 `mouse_move` / `mouse_button`（小步长拆分，使用 `mouse_button 4` 中键让 QEMU 同步光标移动；KIOS 不响应中键）。
- **跨源隔离**：GitHub Pages 不支持自定义响应头，使用 `coi-serviceworker.js` 注册 Service Worker 注入 `Cross-Origin-Opener-Policy: same-origin` 与 `Cross-Origin-Embedder-Policy: require-corp`。

## 目录结构

```
index.html                  网站页面（界面 + 启动/渲染/输入逻辑）
coi-serviceworker.js        跨源隔离 Service Worker
KIOS.img                    KIOS64 2.4.0 单文件系统镜像（64 MB，直接引导，无需解压）
assets/qemu/                QEMU Wasm 运行时（out.js / wasm / worker）
assets/rom/                 SeaBIOS / VGA BIOS 等固件
```

## 本地运行

```bash
# 任意静态服务器均可，只需带上 COOP/COEP 响应头
python3 -m http.server 8765
# 推荐用带响应头的测试服务器：
# Cross-Origin-Opener-Policy: same-origin
# Cross-Origin-Embedder-Policy: require-corp
```

## 说明

- 所有计算都发生在访问者浏览器本地，镜像与固件由 GitHub 仓库/Pages 静态分发。
- 仓库仅保存一个根路径 `KIOS.img`（64 MB，小于 GitHub 单文件 100 MB 限制）；网页直接 fetch `https://etqwfd.github.io/KIOS-web/KIOS.img` 并写入 QEMU MEMFS，不在浏览器内解压，也不写入 Cache Storage。