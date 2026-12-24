# KIOS64 Web

在浏览器中直接体验 **KIOS64** 桌面操作系统的公开网站：基于 QEMU Wasm 在浏览器本地启动 x86_64 虚拟机，加载 QEMU 中安装好的 KIOS64 磁盘镜像，无需后端服务器。

- 在线体验：https://etqwfd.github.io/KIOS-web/
- 仓库：https://github.com/ETQWFD/KIOS-web
- 当前镜像：KIOS64 **v2.3.0（Taihang）** 已安装磁盘（128 MB raw，仓库内以压缩包 `assets/disk.img.gz` 保存，约 2 MB）
- 默认语言：**中文（zh-CN）**

## 体验方式

1. 打开 https://etqwfd.github.io/KIOS-web/ ，等待浏览器下载并解压镜像、启动虚拟机（约 10–20 秒，取决于设备性能）。
2. 登录 KIOS64：默认管理员账户 `KIADIM`，密码 `1234`。点击画面后输入密码并回车，或输入后点击“登录”按钮。
3. 进入桌面后：双击桌面图标打开“此电脑 / 终端 / 文件管理器 / 设置 / 任务管理器”等应用；拖动鼠标即可移动系统光标。
4. 刷新页面会重新从仓库镜像启动，所有操作恢复初始状态（不会写回仓库）。

建议使用桌面版 Chrome / Edge 浏览器（需要 WebAssembly 线程与 `SharedArrayBuffer`）。站点通过 `coi-serviceworker.js` 自动补齐 COOP/COEP 跨源隔离响应头，首次打开会自动刷新一次。

## 语言设置

系统默认中文。**其他语言只能通过系统内终端命令切换**，设置界面不提供语言切换入口：

```sh
lang en-US   # 切换为英文
lang ja-JP   # 切换为日文
lang zh-CN   # 恢复中文
```

## 技术实现

- **虚拟机**：QEMU 8.2 x86_64（Wasm 预构建 `qemu-system-x86_64.wasm`，来自 [ktock/qemu-wasm](https://github.com/ktock/qemu-wasm)），TCG 模式，512 MB 内存。
- **启动参数**：`-display none -monitor stdio -serial none -M pc -m 512M -accel tcg,tb-size=500 -L /pack-rom/ -nic none -drive file=/pack-rootfs/disk.img,format=raw,if=ide -boot c -no-reboot`。
- **画面**：通过 QEMU monitor 的 `pmemsave 0xfd000000 3145728 fb.bin` 抓取 1024×768×32bpp 线性帧缓冲（BGRA），在页面 canvas 中转为 RGBA 渲染。
- **输入**：浏览器键盘/鼠标事件转换为 monitor 的 `sendkey` 与相对鼠标 `mouse_move` / `mouse_button`（小步长拆分，使用 `mouse_button 4` 中键让 QEMU 同步光标移动；KIOS 不响应中键）。
- **跨源隔离**：GitHub Pages 不支持自定义响应头，使用 `coi-serviceworker.js` 注册 Service Worker 注入 `Cross-Origin-Opener-Policy: same-origin` 与 `Cross-Origin-Embedder-Policy: require-corp`。

## 目录结构

```
index.html                  网站页面（界面 + 启动/渲染/输入逻辑）
coi-serviceworker.js        跨源隔离 Service Worker
assets/disk.img.gz          KIOS64 已安装盘 raw 镜像（gzip 压缩，约 2 MB）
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
- 128 MB 原始 `.img` 超过 GitHub 单文件 100 MB 限制，因此 2.3 镜像以 `assets/disk.img.gz` 压缩形式保存；网页启动时在浏览器内实时解压为 128 MB 磁盘。